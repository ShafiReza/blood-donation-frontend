// import { createAuthClient } from 'better-auth/react';
// import { inferAdditionalFields } from 'better-auth/client/plugins';
// import { API_ORIGIN } from './constants';

// export const authClient = createAuthClient({
//   baseURL: API_ORIGIN,
//   plugins: [
//     inferAdditionalFields({
//       user: {
//         bloodGroup: { type: 'string' },
//         district: { type: 'string' },
//         upazila: { type: 'string' },
//       },
//     }),
//   ],
// });


import { createAuthClient } from 'better-auth/react';
import { inferAdditionalFields } from 'better-auth/client/plugins';
import { API_ORIGIN } from './constants';

export const authClient = createAuthClient({
  baseURL: API_ORIGIN,

  // Important: allow the browser to send and receive
  // Better Auth session cookies across origins.
  fetchOptions: {
    credentials: 'include',
  },

  plugins: [
    inferAdditionalFields({
      user: {
        bloodGroup: { type: 'string' },
        district: { type: 'string' },
        upazila: { type: 'string' },
      },
    }),
  ],
});
