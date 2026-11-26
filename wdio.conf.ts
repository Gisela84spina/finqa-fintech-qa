export const config: Record<string, any> = {
    user: process.env.BROWSERSTACK_USERNAME,
    key: process.env.BROWSERSTACK_ACCESS_KEY,
    
    specs: [
        './tests/mobile/**/*.ts'
    ],
    exclude: [],
    capabilities: [{
        platformName: 'android',
        'appium:deviceName': 'Google Pixel 7 Pro',
        'appium:platformVersion': '13.0',
        'appium:automationName': 'UiAutomator2',
        'appium:app': 'bs://sample.app',
        'bstack:options': {
            projectName: 'FinQA Mobile E2E',
            buildName: 'build-mobile-01',
            sessionName: 'TC-MOB-01: Smoke Test Mobile',
            debug: true,
            networkLogs: true
        }
    }],
    services: ['browserstack'],
    framework: 'mocha',
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
};