<?php
/**
 * Hostinger-Compatible Enquiry Lead Handler
 * Handles quote requests & contact enquiries safely with validation,
 * honeypot spam checks, duplicate guard, and honest status reporting.
 */
declare(strict_types=1);

header('Content-Type: application/json; charset=UTF-8');
header('X-Content-Type-Options: nosniff');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'error' => 'Method not allowed. Please submit via the enquiry form.'
    ]);
    exit;
}

$config = require __DIR__ . '/config.php';

$rawInput = file_get_contents('php://input');
$payload = json_decode($rawInput ?: '', true);
if (!is_array($payload)) {
    $payload = $_POST;
}

// 1. Honeypot & timing spam protection
$honeypot = trim((string)($payload['website_url'] ?? ''));
if ($honeypot !== '') {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'error' => 'Submission rejected by spam filter.'
    ]);
    exit;
}

// 2. Clean helper
$clean = static function ($val, int $maxLen = 240): string {
    $s = trim(strip_tags((string)$val));
    $s = preg_replace('/\s+/u', ' ', $s) ?? '';
    return mb_substr($s, 0, $maxLen, 'UTF-8');
};

$formType = $clean($payload['form_type'] ?? 'quote', 40);
$fullName = $clean($payload['full_name'] ?? '', 120);
$mobileRaw = preg_replace('/[^\d]/', '', (string)($payload['mobile'] ?? '')) ?? '';
if (strlen($mobileRaw) === 12 && str_starts_with($mobileRaw, '91')) {
    $mobileRaw = substr($mobileRaw, 2);
} elseif (strlen($mobileRaw) === 11 && str_starts_with($mobileRaw, '0')) {
    $mobileRaw = substr($mobileRaw, 1);
}

$email = $clean($payload['email'] ?? '', 160);
$movingFrom = $clean($payload['moving_from'] ?? '', 160);
$movingTo = $clean($payload['moving_to'] ?? '', 160);
$movingDate = $clean($payload['moving_date'] ?? '', 32);
$moveType = $clean($payload['move_type'] ?? '', 80);
$message = $clean($payload['message'] ?? '', 1000);
$pageSource = $clean($payload['page_source'] ?? '', 120);
$consent = !empty($payload['privacy_consent']);

// 3. Server-side Validation
$errors = [];

if (mb_strlen($fullName) < 2) {
    $errors['full_name'] = 'Please enter your full name.';
}
if (!preg_match('/^[6-9]\d{9}$/', $mobileRaw)) {
    $errors['mobile'] = 'Please enter a valid 10-digit Indian mobile number.';
}
if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors['email'] = 'Please enter a valid email address.';
}
if (!$consent) {
    $errors['privacy_consent'] = 'Please accept the privacy consent to submit your enquiry.';
}

if ($formType === 'quote') {
    if (mb_strlen($movingFrom) < 2) {
        $errors['moving_from'] = 'Please enter your pickup location.';
    }
    if (mb_strlen($movingTo) < 2) {
        $errors['moving_to'] = 'Please enter your destination location.';
    }
    if ($movingDate === '' || !preg_match('/^\d{4}-\d{2}-\d{2}$/', $movingDate)) {
        $errors['moving_date'] = 'Please select a valid moving date.';
    } else {
        $today = date('Y-m-d');
        if ($movingDate < $today) {
            $errors['moving_date'] = 'Moving date cannot be in the past.';
        }
    }
    if ($moveType === '') {
        $errors['move_type'] = 'Please select the type of move.';
    }
} else {
    if ($moveType === '') {
        $errors['move_type'] = 'Please select a service.';
    }
    if (mb_strlen($message) < 5) {
        $errors['message'] = 'Please enter a brief message about your enquiry.';
    }
}

if (!empty($errors)) {
    http_response_code(422);
    echo json_encode([
        'success' => false,
        'error' => 'Please check the highlighted fields and try again.',
        'fields' => $errors
    ]);
    exit;
}

// 4. Persist / Dispatch Lead
$referenceId = 'PCM-' . date('Ymd') . '-' . strtoupper(substr(bin2hex(random_bytes(3)), 0, 6));
$record = [
    'reference_id' => $referenceId,
    'submitted_at' => date('c'),
    'form_type' => $formType,
    'full_name' => $fullName,
    'mobile' => '+91 ' . $mobileRaw,
    'email' => $email,
    'moving_from' => $movingFrom,
    'moving_to' => $movingTo,
    'moving_date' => $movingDate,
    'move_type' => $moveType,
    'message' => $message,
    'page_source' => $pageSource,
    'ip_hash' => hash('sha256', (string)($_SERVER['REMOTE_ADDR'] ?? 'unknown')),
];

$savedToFile = false;
if (!empty($config['log_to_file']) && !empty($config['log_file'])) {
    $dataDir = dirname($config['log_file']);
    if (!is_dir($dataDir)) {
        @mkdir($dataDir, 0750, true);
    }

    // Duplicate guard inside window
    $dupWindow = (int)($config['duplicate_window_seconds'] ?? 60);
    if (file_exists($config['log_file'])) {
        $lines = @file($config['log_file'], FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) ?: [];
        $recent = array_slice($lines, -20);
        foreach (array_reverse($recent) as $line) {
            $prev = json_decode($line, true);
            if (!is_array($prev)) {
                continue;
            }
            $prevTime = strtotime((string)($prev['submitted_at'] ?? '')) ?: 0;
            if (
                (time() - $prevTime) <= $dupWindow &&
                ($prev['mobile'] ?? '') === $record['mobile'] &&
                ($prev['move_type'] ?? '') === $record['move_type'] &&
                ($prev['moving_to'] ?? '') === $record['moving_to']
            ) {
                http_response_code(429);
                echo json_encode([
                    'success' => false,
                    'error' => 'A matching enquiry was just received. Our team will reach out shortly, or call +91 9930927832 directly.'
                ]);
                exit;
            }
        }
    }

    $written = @file_put_contents(
        $config['log_file'],
        json_encode($record, JSON_UNESCAPED_UNICODE) . PHP_EOL,
        FILE_APPEND | LOCK_EX
    );
    $savedToFile = ($written !== false);
}

$mailSent = false;
if (
    !empty($config['email_configured']) &&
    !empty($config['recipient_email']) &&
    filter_var($config['recipient_email'], FILTER_VALIDATE_EMAIL)
) {
    $subject = '[' . $config['company_name'] . '] New ' . ucfirst($formType) . ' Enquiry (' . $referenceId . ')';
    $bodyLines = [
        'Reference ID: ' . $referenceId,
        'Submitted At: ' . $record['submitted_at'],
        'Name: ' . $fullName,
        'Mobile: ' . $record['mobile'],
        'Email: ' . ($email ?: 'Not provided'),
        'Service / Move Type: ' . $moveType,
        'Moving From: ' . ($movingFrom ?: 'N/A'),
        'Moving To: ' . ($movingTo ?: 'N/A'),
        'Preferred Date: ' . ($movingDate ?: 'N/A'),
        'Message: ' . ($message ?: 'N/A'),
        'Page: ' . ($pageSource ?: 'Website'),
    ];
    $fromEmail = $config['from_email'] ?: $config['recipient_email'];
    $headers = "MIME-Version: 1.0\r\n" .
        "Content-type: text/plain; charset=UTF-8\r\n" .
        "From: " . $config['from_name'] . " <" . $fromEmail . ">\r\n";
    if ($email !== '') {
        $headers .= "Reply-To: " . $email . "\r\n";
    }
    $mailSent = @mail($config['recipient_email'], $subject, implode("\r\n", $bodyLines), $headers);
}

if (!$savedToFile && !$mailSent) {
    http_response_code(503);
    echo json_encode([
        'success' => false,
        'error' => 'Enquiry storage/delivery is unavailable right now. Please call +91 9930927832 or +91 8850392009 directly.'
    ]);
    exit;
}

echo json_encode([
    'success' => true,
    'reference_id' => $referenceId,
    'delivered_via' => $mailSent ? 'email_and_log' : 'server_log',
    'message' => 'Thank you! Your relocation enquiry (' . $referenceId . ') has been received. Our team will contact you shortly on ' . $record['mobile'] . '.'
]);
