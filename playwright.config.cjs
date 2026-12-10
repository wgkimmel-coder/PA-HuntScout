const {defineConfig}=require('@playwright/test');

module.exports=defineConfig({
  testDir:'./tests',
  testMatch:'map.spec.cjs',
  use:{
    baseURL:'http://127.0.0.1:8765',
    launchOptions:{executablePath:process.env.KEYSTONE_CHROMIUM},
    proxy:process.env.KEYSTONE_TEST_PROXY
      ? {server:process.env.KEYSTONE_TEST_PROXY,bypass:'127.0.0.1'}
      : undefined,
  },
  projects:[
    {name:'mobile',use:{viewport:{width:390,height:844},isMobile:true,hasTouch:true}},
    {name:'desktop',use:{viewport:{width:1280,height:900}}},
  ],
  webServer:{
    command:'python3 -m http.server 8765 --bind 127.0.0.1',
    url:'http://127.0.0.1:8765/huntscout-preview.html',
    reuseExistingServer:!process.env.CI,
  },
});
