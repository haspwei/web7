<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

date_default_timezone_set('Europe/Kyiv');

$immediateFile = 'events_immediate.json';
$batchFile = 'events_batch.json';

$input = file_get_contents('php://input');
$data = json_decode($input, true);

if (!$data) {
    echo json_encode(['status' => 'error', 'message' => 'Invalid JSON']);
    exit;
}

$method = $data['method'] ?? '';

if ($method === 'immediate') {

    $event = [
        'eventNumber' => $data['eventNumber'] ?? 0,
        'clientTimestamp' => $data['timestamp'] ?? '',
        'serverTimestamp' => date('Y-m-d H:i:s.u'),
        'message' => $data['message'] ?? ''
    ];
    
    $events = [];
    if (file_exists($immediateFile)) {
        $content = file_get_contents($immediateFile);
        $events = json_decode($content, true) ?: [];
    }

    $events[] = $event;

    file_put_contents($immediateFile, json_encode($events, JSON_PRETTY_PRINT));
    
    echo json_encode([
        'status' => 'success',
        'method' => 'immediate',
        'serverTimestamp' => $event['serverTimestamp'],
        'eventNumber' => $event['eventNumber']
    ]);
    
} elseif ($method === 'batch') {
    $batchEvents = $data['events'] ?? [];
    
    $serverEvents = [];
    foreach ($batchEvents as $event) {
        $serverEvent = [
            'eventNumber' => $event['eventNumber'] ?? 0,
            'timestamp' => $event['timestamp'] ?? '',
            'serverTimestamp' => date('Y-m-d H:i:s.u'),
            'message' => $event['message'] ?? ''
        ];
        $serverEvents[] = $serverEvent;
    }
    
    $events = [];
    if (file_exists($batchFile)) {
        $content = file_get_contents($batchFile);
        $events = json_decode($content, true) ?: [];
    }
    
    $events = array_merge($events, $serverEvents);
    
    file_put_contents($batchFile, json_encode($events, JSON_PRETTY_PRINT));
    
    echo json_encode([
        'status' => 'success',
        'method' => 'batch',
        'eventsCount' => count($serverEvents),
        'serverTimestamp' => date('Y-m-d H:i:s.u')
    ]);
    
} else {
    echo json_encode(['status' => 'error', 'message' => 'Unknown method']);
}
?>