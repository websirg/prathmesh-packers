<?php
/**
 * Server-Side Enquiry Configuration — Prathmesh Cargo Packers & Movers
 * ---------------------------------------------------------------------
 * Update `recipient_email` and optional SMTP settings once owner confirms
 * the official business email address.
 */
return [
    'company_name' => 'Prathmesh Cargo Packers & Movers',
    // Set to true and fill in verified email before enabling mail dispatch on live server
    'email_configured' => false,
    'recipient_email' => '',
    'from_email' => '',
    'from_name' => 'Prathmesh Cargo Website Enquiries',
    // Local JSONL storage inside api/data/ (protected by .htaccess)
    'log_to_file' => true,
    'log_file' => __DIR__ . '/data/enquiries.jsonl',
    // Allowed rate window in seconds for duplicate phone+route check
    'duplicate_window_seconds' => 60,
];
