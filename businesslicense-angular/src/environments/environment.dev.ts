import { urls } from './url';
import { staticURLs } from './staticURL';

export const environment = {
  production: false,
  host: 'https://bl.appening.xyz/',
  alarmPermitHost: 'https://ap.appening.xyz/',
  cannabisHost:'https://cb.appening.xyz/',
  tradeWasteHost: 'https://tw.appening.xyz/',

  ...urls,
  ...staticURLs,
};
