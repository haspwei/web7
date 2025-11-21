<?php

header('Content-Type: application/json');

$filename = 'events.json';

if (file_exists($filename)) {
    $result = file_put_contents($filename, json_encode([], JSON_PRETTY_PRINT));
    
    if ($result !== false) {
        echo json_encode([
            'success' => true,
            'message' => 'Events cleared successfully',
            'timestamp' => date('Y-m-d H:i:s')
        ]);
    } else {
        echo json_encode([
            'success' => false,
            'message' => 'Failed to clear events',
            'timestamp' => date('Y-m-d H:i:s')
        ]);
    }
} else {
    file_put_contents($filename, json_encode([], JSON_PRETTY_PRINT));
    echo json_encode([
        'success' => true,
        'message' => 'Events file created',
        'timestamp' => date('Y-m-d H:i:s')
    ]);
}
?>