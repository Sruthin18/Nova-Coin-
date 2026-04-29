import admin from 'firebase-admin';
try {
  admin.initializeApp({ projectId: 'smmedge' });
  console.log('Setup ok');
  admin.auth().verifyIdToken('invalid_token').catch(e => {
    console.log('Error verifying:', e.message);
  });
} catch(e) { console.error(e); }
