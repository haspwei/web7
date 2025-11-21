<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET');

$immediateFile = 'events_immediate.json';
$batchFile = 'events_batch.json';

$immediateEvents = [];
$batchEvents = [];

if (file_exists($immediateFile)) {
    $content = file_get_contents($immediateFile);
    $immediateEvents = json_decode($content, true) ?: [];
}

if (file_exists($batchFile)) {
    $content = file_get_contents($batchFile);
    $batchEvents = json_decode($content, true) ?: [];
}

echo json_encode([
    'status' => 'success',
    'immediateEvents' => $immediateEvents,
    'batchEvents' => $batchEvents,
    'immediateCount' => count($immediateEvents),
    'batchCount' => count($batchEvents)
]);

file_put_contents($immediateFile, '[]');
file_put_contents($batchFile, '[]');
?>