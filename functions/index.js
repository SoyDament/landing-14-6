const { onRequest } = require("firebase-functions/v2/https");
const admin = require('firebase-admin');
admin.initializeApp();

exports.sendMassNotification = onRequest({ 
    cors: true, // Esto habilita CORS automáticamente en v2
    invoker: 'public' // Esto hace que la función sea accesible sin autenticación IAM
}, async (req, res) => {
    // Si bien cors: true debería bastar, forzamos los headers para mayor seguridad
    res.set('Access-Control-Allow-Origin', '*');
    res.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.set('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.status(204).send('');
        return;
    }

    const { title, body } = req.body;

    if (!title || !body) {
        return res.status(400).send({ error: 'Faltan campos title o body' });
    }

    try {
        console.log('Iniciando envío masivo...', { title, body });
        const tokensSnapshot = await admin.firestore().collection('notification_tokens').get();
        const tokens = tokensSnapshot.docs.map(doc => doc.data().token);
        
        console.log(`Tokens encontrados: ${tokens.length}`);

        if (tokens.length === 0) {
            return res.status(200).send({ message: 'No hay tokens registrados', success: true });
        }

        const message = {
            notification: { title, body },
            tokens: tokens,
        };

        console.log('Enviando a FCM...');
        const response = await admin.messaging().sendEachForMulticast(message);

        console.log('Resultado:', { success: response.successCount, failure: response.failureCount });

        res.status(200).send({
            success: true,
            responses: response.successCount,
            failureCount: response.failureCount
        });
    } catch (error) {
        console.error('ERROR EN FUNCTION:', error);
        res.status(500).send({ error: error.message });
    }
});
