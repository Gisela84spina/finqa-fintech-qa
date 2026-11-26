import assert from 'node:assert';

describe('FINQA - Mobile E2E Suite (BrowserStack)', () => {
    it('TC-MOB-01: Validar conexion inicial con dispositivo Android en la nube', async () => {
        // Tipamos globalThis como any para que reconozca browser sin chocar con TypeScript
        const wdioBrowser = (globalThis as any).browser;
        
        const currentContext = await wdioBrowser.getContexts();
        assert.ok(currentContext, 'El contexto mobile debe estar definido');
        console.info('Sesion mobile iniciada exitosamente en BrowserStack.');
    });
});