<?php

namespace OCA\LetterMaker\Controller;

use OCA\LetterMaker\Service\TemplateService;
use OCA\LetterMaker\Service\UserPresetService;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http;
use OCP\AppFramework\Http\DataDisplayResponse;
use OCP\AppFramework\Http\JSONResponse;
use OCP\AppFramework\Http\Response;
use OCP\IRequest;
use OCP\IUserSession;

class PresetController extends Controller
{

    private UserPresetService $userPresetService;
    private TemplateService $templateService;
    private IUserSession $userSession;

    public function __construct(
        string $appName,
        IRequest $request,
        UserPresetService $userPresetService,
        TemplateService $templateService,
        IUserSession $userSession
    ) {
        parent::__construct($appName, $request);
        $this->userPresetService = $userPresetService;
        $this->templateService = $templateService;
        $this->userSession = $userSession;
    }

    private function getUid(): string
    {
        return $this->userSession->getUser()->getUID();
    }

    /**
     * @NoAdminRequired
     */
    public function getSenderPreset(): JSONResponse
    {
        try {
            $uid = $this->getUid();
            $preset = $this->userPresetService->getSenderPreset($uid);
            $hasSignature = $this->userPresetService->hasSignature($uid);
            return new JSONResponse(['preset' => $preset, 'hasSignature' => $hasSignature]);
        } catch (\Exception $e) {
            return new JSONResponse(
                ['error' => $e->getMessage()],
                Http::STATUS_INTERNAL_SERVER_ERROR
            );
        }
    }

    /**
     * @NoAdminRequired
     */
    public function saveSenderPreset(): JSONResponse
    {
        $data = [
            'sender_name' => $this->request->getParam('sender_name'),
            'sender_info' => $this->request->getParam('sender_info'),
            'sender_street' => $this->request->getParam('sender_street'),
            'sender_zip' => $this->request->getParam('sender_zip'),
            'sender_city' => $this->request->getParam('sender_city'),
        ];

        try {
            $this->userPresetService->saveSenderPreset($this->getUid(), $data);
            return new JSONResponse(['status' => 'ok']);
        } catch (\Exception $e) {
            return new JSONResponse(
                ['error' => $e->getMessage()],
                Http::STATUS_INTERNAL_SERVER_ERROR
            );
        }
    }

    /**
     * @NoAdminRequired
     */
    public function deleteSenderPreset(): JSONResponse
    {
        try {
            $this->userPresetService->deleteSenderPreset($this->getUid());
            return new JSONResponse(['status' => 'ok']);
        } catch (\Exception $e) {
            return new JSONResponse(
                ['error' => $e->getMessage()],
                Http::STATUS_INTERNAL_SERVER_ERROR
            );
        }
    }

    /**
     * @NoAdminRequired
     */
    public function getSignature(): Response
    {
        try {
            $content = $this->userPresetService->getSignature($this->getUid());
        } catch (\Exception $e) {
            return new JSONResponse(
                ['error' => $e->getMessage()],
                Http::STATUS_INTERNAL_SERVER_ERROR
            );
        }

        if ($content === null) {
            return new JSONResponse(
                ['error' => 'No signature stored.'],
                Http::STATUS_NOT_FOUND
            );
        }

        return new DataDisplayResponse($content, Http::STATUS_OK, ['Content-Type' => 'image/png']);
    }

    /**
     * @NoAdminRequired
     */
    public function uploadSignature(): JSONResponse
    {
        $signaturePng = $this->request->getUploadedFile('signature_png');

        try {
            $this->userPresetService->saveSignature($this->getUid(), $signaturePng);
            return new JSONResponse(['status' => 'ok']);
        } catch (\Exception $e) {
            return new JSONResponse(
                ['error' => $e->getMessage()],
                Http::STATUS_INTERNAL_SERVER_ERROR
            );
        }
    }

    /**
     * @NoAdminRequired
     */
    public function deleteSignature(): JSONResponse
    {
        try {
            $this->userPresetService->deleteSignature($this->getUid());
            return new JSONResponse(['status' => 'ok']);
        } catch (\Exception $e) {
            return new JSONResponse(
                ['error' => $e->getMessage()],
                Http::STATUS_INTERNAL_SERVER_ERROR
            );
        }
    }

    /**
     * @NoAdminRequired
     */
    public function getSignaturePlacement(): JSONResponse
    {
        try {
            $templateName = (string) $this->request->getParam('template_name', 'letter');
            $placement = $this->templateService->getSignaturePlacement($templateName !== '' ? $templateName : 'letter');
            return new JSONResponse($placement);
        } catch (\Exception $e) {
            return new JSONResponse(
                ['error' => $e->getMessage()],
                Http::STATUS_INTERNAL_SERVER_ERROR
            );
        }
    }

}
