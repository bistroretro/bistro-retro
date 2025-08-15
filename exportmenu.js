const admin = require('firebase-admin');
const fs = require('fs');

// Caminho para sua chave de serviço
const serviceAccount = require('./serviceAccountKey.json');

// Inicializa o Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function exportMenuItems() {
    try {
        console.log('📥 Buscando itens do cardápio no Firestore...');
        const snapshot = await db.collection('menuItems').get();

        if (snapshot.empty) {
            console.log('⚠ Nenhum item encontrado.');
            return;
        }

        let items = [];
        snapshot.forEach(doc => {
            items.push({
                id: doc.id,
                ...doc.data()
            });
        });

        // Salva em um arquivo JavaScript no formato de array
        const output = `const menuItems = ${JSON.stringify(items, null, 4)};`;
        fs.writeFileSync('export_menuItems.js', output, 'utf8');

        console.log(`✅ Exportação concluída! ${items.length} itens salvos em export_menuItems.js`);
    } catch (error) {
        console.error("❌ Erro ao exportar itens:", error);
    }
}

exportMenuItems();
