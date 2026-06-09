import { staticURLs } from './staticURL';
import { urls } from './url';

export const environment = {
  production: true,
  host: 'https://api-business.licenseportal.us/',
  /*
  http://35.168.104.80/
  */
  alarmPermitHost: 'https://licenseportal.us/',
  cannabisHost:'https://cannabis.licenseportal.us/',
  tradeWasteHost: 'https://tradewaste.licenseportal.us/',

  ...urls,
  ...staticURLs
};
