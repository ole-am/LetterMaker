<?php

namespace OCA\LetterMaker\Service;

use OCP\Files\IAppData;
use OCP\Files\NotFoundException;
use OCP\Files\SimpleFS\ISimpleFolder;

class UserPresetService
{
    private const DEFAULTS_FOLDER = 'defaults';
    private const DEFAULTS_FILE = 'defaults.json';
    private const SIGNATURE_FILE = 'signature.png';

    // Defense in depth: the frontend already downscales signatures before upload,
    // but the API can be called directly, so the backend enforces its own cap too.
    private const SIGNATURE_MAX_DIMENSION_PX = 2000;

    private const PRESET_FIELDS = [
        'sender_name',
        'sender_info',
        'sender_street',
        'sender_zip',
        'sender_city',
    ];

    public function __construct(private IAppData $appData)
    {
    }

    public function getSenderPreset(string $uid): ?array
    {
        $folder = $this->findUserFolder($uid);
        if ($folder === null || !$folder->fileExists(self::DEFAULTS_FILE)) {
            return null;
        }

        $content = $folder->getFile(self::DEFAULTS_FILE)->getContent();
        $data = json_decode($content, true);
        if (!is_array($data)) {
            return null;
        }

        return $this->normalizePresetFields($data);
    }

    public function saveSenderPreset(string $uid, array $data): void
    {
        $payload = $this->normalizePresetFields($data);
        $json = json_encode($payload, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
        if ($json === false) {
            throw new \RuntimeException('Failed to encode sender preset.');
        }

        $folder = $this->getOrCreateUserFolder($uid);
        $this->writeFile($folder, self::DEFAULTS_FILE, $json);
    }

    public function deleteSenderPreset(string $uid): void
    {
        $folder = $this->findUserFolder($uid);
        if ($folder !== null && $folder->fileExists(self::DEFAULTS_FILE)) {
            $folder->getFile(self::DEFAULTS_FILE)->delete();
        }
    }

    public function getSignature(string $uid): ?string
    {
        $folder = $this->findUserFolder($uid);
        if ($folder === null || !$folder->fileExists(self::SIGNATURE_FILE)) {
            return null;
        }

        return $folder->getFile(self::SIGNATURE_FILE)->getContent();
    }

    /**
     * Cheap existence check for the stored signature, without reading its content.
     * Used to let the frontend know whether a signature is available to load,
     * without downloading the binary on every page load.
     */
    public function hasSignature(string $uid): bool
    {
        $folder = $this->findUserFolder($uid);
        return $folder !== null && $folder->fileExists(self::SIGNATURE_FILE);
    }

    public function saveSignature(string $uid, $signatureUpload): void
    {
        if (empty($signatureUpload) || !is_array($signatureUpload)) {
            throw new \RuntimeException('Signature upload missing.');
        }

        $tmpPath = $signatureUpload['tmp_name'] ?? '';
        $errorCode = (int) ($signatureUpload['error'] ?? UPLOAD_ERR_NO_FILE);
        if ($errorCode !== UPLOAD_ERR_OK) {
            throw new \RuntimeException('Signature upload failed with error code: ' . $errorCode);
        }
        if ($tmpPath === '' || !is_file($tmpPath)) {
            throw new \RuntimeException('Signature upload missing temporary file.');
        }

        // Verify the actual image content, not just the filename/mime string,
        // since only PNG signatures are supported.
        $imageInfo = @getimagesize($tmpPath);
        if ($imageInfo === false || $imageInfo[2] !== IMAGETYPE_PNG) {
            throw new \RuntimeException('Only PNG images are allowed for the signature.');
        }
        if ($imageInfo[0] > self::SIGNATURE_MAX_DIMENSION_PX || $imageInfo[1] > self::SIGNATURE_MAX_DIMENSION_PX) {
            throw new \RuntimeException('Signature image is too large. Maximum dimension is ' . self::SIGNATURE_MAX_DIMENSION_PX . 'px.');
        }

        $content = @file_get_contents($tmpPath);
        if ($content === false) {
            throw new \RuntimeException('Failed to read uploaded signature.');
        }

        $folder = $this->getOrCreateUserFolder($uid);
        $this->writeFile($folder, self::SIGNATURE_FILE, $content);
    }

    public function deleteSignature(string $uid): void
    {
        $folder = $this->findUserFolder($uid);
        if ($folder !== null && $folder->fileExists(self::SIGNATURE_FILE)) {
            $folder->getFile(self::SIGNATURE_FILE)->delete();
        }
    }

    /**
     * Returns the per-user folder if it already exists, null otherwise.
     * Never creates anything - used for read paths.
     */
    private function findUserFolder(string $uid): ?ISimpleFolder
    {
        try {
            $defaultsFolder = $this->appData->getFolder(self::DEFAULTS_FOLDER);
            return $defaultsFolder->getFolder($uid);
        } catch (NotFoundException $e) {
            return null;
        }
    }

    /**
     * Lazily creates the shared "defaults" folder and the per-user
     * subfolder within it on first write, regardless of whether the
     * sender preset or the signature is saved first.
     */
    private function getOrCreateUserFolder(string $uid): ISimpleFolder
    {
        try {
            $defaultsFolder = $this->appData->getFolder(self::DEFAULTS_FOLDER);
        } catch (NotFoundException $e) {
            $defaultsFolder = $this->appData->newFolder(self::DEFAULTS_FOLDER);
        }

        try {
            return $defaultsFolder->getFolder($uid);
        } catch (NotFoundException $e) {
            return $defaultsFolder->newFolder($uid);
        }
    }

    private function writeFile(ISimpleFolder $folder, string $name, string $content): void
    {
        if ($folder->fileExists($name)) {
            $folder->getFile($name)->putContent($content);
        } else {
            $folder->newFile($name, $content);
        }
    }

    private function normalizePresetFields(array $data): array
    {
        $result = [];
        foreach (self::PRESET_FIELDS as $field) {
            $result[$field] = isset($data[$field]) ? (string) $data[$field] : '';
        }
        return $result;
    }
}
