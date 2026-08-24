<?php

return [
    'routes' => [
        ['name' => 'page#index', 'url' => '/', 'verb' => 'GET'],
        ['name' => 'letter#generate', 'url' => '/api/generate', 'verb' => 'POST'],
        ['name' => 'letter#templates', 'url' => '/api/templates', 'verb' => 'GET'],
        ['name' => 'letter#previewTemplate', 'url' => '/api/templates/preview', 'verb' => 'POST'],
        ['name' => 'letter#deleteTemplate', 'url' => '/api/templates/delete', 'verb' => 'POST'],
        ['name' => 'letter#uploadTemplate', 'url' => '/api/templates/upload', 'verb' => 'POST'],
        ['name' => 'letter#resetTemplates', 'url' => '/api/templates/reset', 'verb' => 'POST'],
        ['name' => 'letter#downloadTemplate', 'url' => '/api/templates/download', 'verb' => 'GET'],
        ['name' => 'preset#getSenderPreset', 'url' => '/api/sender-preset', 'verb' => 'GET'],
        ['name' => 'preset#saveSenderPreset', 'url' => '/api/sender-preset', 'verb' => 'POST'],
        ['name' => 'preset#deleteSenderPreset', 'url' => '/api/sender-preset', 'verb' => 'DELETE'],
        ['name' => 'preset#getSignature', 'url' => '/api/signature', 'verb' => 'GET'],
        ['name' => 'preset#uploadSignature', 'url' => '/api/signature', 'verb' => 'POST'],
        ['name' => 'preset#deleteSignature', 'url' => '/api/signature', 'verb' => 'DELETE'],
        ['name' => 'preset#getSignaturePlacement', 'url' => '/api/signature-placement', 'verb' => 'GET'],
    ]
];
