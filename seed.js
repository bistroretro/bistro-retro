// Importa as ferramentas necessárias do Firebase Admin SDK
const admin = require('firebase-admin');

// Aponta para o arquivo da sua chave de conta de serviço
const serviceAccount = require('./serviceAccountKey.json');

// Inicializa o aplicativo Firebase Admin com suas credenciais
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

// Obtém uma referência ao seu banco de dados Firestore
const db = admin.firestore();

// --- DADOS PARA AS CATEGORIAS ---
const categoriesToSeed = [
    { "id": "pizzas_salgadas", "name": "Pizzas Salgadas", "order": 10 },
    { "id": "pizzas_doces", "name": "Pizzas Doces", "order": 20 },
    { "id": "hamburgueres", "name": "Hambúrgueres", "order": 30 },
    { "id": "xis", "name": "Xis", "order": 40 },
    { "id": "petiscos", "name": "Petiscos", "order": 50 },
    { "id": "porcoes_especiais", "name": "Porções Especiais", "order": 60 },
    { "id": "sobremesas", "name": "Sobremesas", "order": 70 }
];

// --- DADOS PARA A CONFIGURAÇÃO GERAL ---
const initialConfig = {
    borderPrice: 8.00,
    availableBorders: ["Catupiry", "Cheddar", "Chocolate ao Leite", "Chocolate Branco"],
    defaultPizzaPrices: {
        broto: 35.00,
        media: 70.00,
        grande: 80.00
    }
};

// --- LISTA COMPLETA DE ITENS DO CARDÁPIO ---
const menuItems = [
    // Pizzas Salgadas
    { id: "pizza_calabresa", name: "Calabresa", description: "Queijo mussarela, calabresa e orégano", imageURL: "https://images.unsplash.com/photo-1595854341625-f33ee10dbf94?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80", category: "pizzas_salgadas", isVegetarian: false, isSpicy: false, additionalPrice: 0 },
    { id: "pizza_bacon", name: "Bacon", description: "Queijo mussarela, bacon em tiras e orégano", imageURL: "https://images.unsplash.com/photo-1595854341625-f33ee10dbf94?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80", category: "pizzas_salgadas", isVegetarian: false, isSpicy: false, additionalPrice: 0 },
    { id: "pizza_quatro_queijos", name: "Quatro Queijos", description: "Queijo mussarela, parmesão, provolone, cheddar, requeijão e orégano", imageURL: "https://images.unsplash.com/photo-1595854341625-f33ee10dbf94?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80", category: "pizzas_salgadas", isVegetarian: true, isSpicy: false, additionalPrice: 0 },
    { id: "pizza_peperoni", name: "Peperoni", description: "Queijo mussarela, peperoni e orégano", imageURL: "https://images.unsplash.com/photo-1595854341625-f33ee10dbf94?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80", category: "pizzas_salgadas", isVegetarian: false, isSpicy: true, additionalPrice: 0 },
    { id: "pizza_coracao", name: "Coração", description: "Queijo mussarela, coração de frango e orégano", imageURL: "https://images.unsplash.com/photo-1595854341625-f33ee10dbf94?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80", category: "pizzas_salgadas", isVegetarian: false, isSpicy: false, additionalPrice: 8.00 },
    { id: "pizza_doritos", name: "Doritos", description: "Queijo mussarela, cheddar, requeijão, Doritos e orégano", imageURL: "https://images.unsplash.com/photo-1595854341625-f33ee10dbf94?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80", category: "pizzas_salgadas", isVegetarian: true, isSpicy: false, additionalPrice: 8.00 },
    { id: "pizza_file_quatro_queijos", name: "Filé Quatro Queijos", description: "Queijo mussarela, parmesão, provolone, cheddar, requeijão, filé mignon e orégano", imageURL: "https://images.unsplash.com/photo-1595854341625-f33ee10dbf94?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80", category: "pizzas_salgadas", isVegetarian: false, isSpicy: false, additionalPrice: 8.00 },
    { id: "pizza_picanha", name: "Picanha", description: "Queijo mussarela, picanha acebolada e orégano", imageURL: "https://images.unsplash.com/photo-1595854341625-f33ee10dbf94?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80", category: "pizzas_salgadas", isVegetarian: false, isSpicy: false, additionalPrice: 8.00 },
    // Pizzas Doces
    { id: "pizza_doce_sensacao", name: "Sensação", description: "Chocolate preto/branco com morangos", imageURL: "https://images.unsplash.com/photo-1595854341625-f33ee10dbf94?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80", category: "pizzas_doces", isVegetarian: true, isSpicy: false, additionalPrice: 0 },
    { id: "pizza_doce_sorvete", name: "Sorvete", description: "Chocolate preto/branco com sorvete", imageURL: "https://images.unsplash.com/photo-1595854341625-f33ee10dbf94?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80", category: "pizzas_doces", isVegetarian: true, isSpicy: false, additionalPrice: 8.00 },
    { id: "pizza_doce_nutella_e_ninho", name: "Nutella e Ninho", description: "Chocolate preto/branco", imageURL: "https://images.unsplash.com/photo-1595854341625-f33ee10dbf94?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80", category: "pizzas_doces", isVegetarian: true, isSpicy: false, additionalPrice: 8.00 },
    
    
    // Hambúrgueres
    { id: "hamburguer_elvis_presley", name: "Elvis Presley", description: "Pão de brioche, molho verde, alface, tomate, queijo mussarela, hambúrguer caseiro, cheddar e ovo", price: 32.00, imageURL: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80", category: "hamburgueres", isVegetarian: false, isSpicy: false },
    { id: "hamburguer_beatles", name: "Beatles", description: "Pão com gergelim, molho barbecue, rúcula, queijo mussarela, hambúrguer de costela, cebola caramelizada e tiras de bacon", price: 35.00, imageURL: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80", category: "hamburgueres", isVegetarian: false, isSpicy: false },
    { id: "hamburguer_rita_lee", name: "Rita Lee", description: "Pão com gergelim, molho barbecue, rúcula, queijo mussarela, hambúrguer de costela, tiras de carne e cebola roxa", price: 35.00, imageURL: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80", category: "hamburgueres", isVegetarian: false, isSpicy: false },
    { id: "hamburguer_chaplin", name: "Chaplin", description: "Pão de brioche, molho da casa, alface, queijo mussarela, hambúrguer caseiro, provolone, calabresa, tiras de bacon, cebola e batata frita", price: 35.00, imageURL: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80", category: "hamburgueres", isVegetarian: false, isSpicy: false },
    { id: "hamburguer_queen", name: "Queen", description: "Molho da casa, queijo mussarela, 2 hambúrgueres de gado, cheddar, tiras de bacon, calabresa e requeijão", price: 38.00, imageURL: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80", category: "hamburgueres", isVegetarian: false, isSpicy: false },
    { id: "hamburguer_mamonas", name: "Mamonas", description: "Molho de queijos, alface, tomate, queijo mussarela, hambúrguer de gado, cheddar, requeijão e Doritos", price: 35.00, imageURL: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80", category: "hamburgueres", isVegetarian: false, isSpicy: false },
    // Xis
    { id: "xis_salada", name: "Xis Salada", description: "Maionese, milho, ervilha, alface, tomate, presunto, queijo mussarela, hambúrguer caseiro e ovo", price: 23.00, imageURL: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80", category: "xis", isVegetarian: false, isSpicy: false },
    { id: "xis_calabresa", name: "Xis Calabresa", description: "Maionese, milho, ervilha, alface, tomate, presunto, queijo mussarela, hambúrguer caseiro, calabresa e ovo", price: 24.00, imageURL: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80", category: "xis", isVegetarian: false, isSpicy: false },
    { id: "xis_bacon", name: "Xis Bacon", description: "Maionese, milho, ervilha, alface, tomate, presunto, queijo mussarela, hambúrguer caseiro, bacon em cubos e ovo", price: 24.00, imageURL: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80", category: "xis", isVegetarian: false, isSpicy: false },
    { id: "xis_frango", name: "Xis Frango", description: "Maionese, milho, ervilha, alface, tomate, presunto, queijo mussarela, hambúrguer caseiro, strogonoff de frango e ovo", price: 24.00, imageURL: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80", category: "xis", isVegetarian: false, isSpicy: false },
    { id: "xis_carnivoro", name: "Xis Carnívoro", description: "Maionese, presunto, queijo mussarela, hambúrguer caseiro e ovo", price: 22.00, imageURL: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80", category: "xis", isVegetarian: false, isSpicy: false },
    { id: "xis_tudo", name: "Xis Tudo", description: "Maionese, milho, ervilha, alface, tomate, presunto, queijo mussarela, hambúrguer caseiro, calabresa, bacon em cubos e ovo", price: 27.00, imageURL: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80", category: "xis", isVegetarian: false, isSpicy: false },
    // Petiscos
    { id: "petisco_batata_frita", name: "Batata Frita", description: "Porção de batata frita", price: 30.00, imageURL: "https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80", category: "petiscos", isVegetarian: true, isSpicy: false },
    { id: "petisco_batata_frita_especial", name: "Batata Frita Especial", description: "Com bacon em cubos e cheddar", price: 35.00, imageURL: "https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80", category: "petiscos", isVegetarian: false, isSpicy: false },
    { id: "petisco_batata_ondulada", name: "Batata Ondulada", description: "Porção de batata ondulada", price: 35.00, imageURL: "https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80", category: "petiscos", isVegetarian: true, isSpicy: false },
    { id: "petisco_carne_acebolada", name: "Carne Acebolada", description: "Porção de carne acebolada", price: 48.00, imageURL: "https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80", category: "petiscos", isVegetarian: false, isSpicy: false },
    { id: "petisco_file_de_tilapia", name: "Filé de Tilápia", description: "Porção de filé de tilápia", price: 48.00, imageURL: "https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80", category: "petiscos", isVegetarian: false, isSpicy: false },
    { id: "petisco_frango_frito", name: "Frango Frito", description: "Porção de frango frito", price: 30.00, imageURL: "https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80", category: "petiscos", isVegetarian: false, isSpicy: false },
    // Porções Especiais
    { id: "porcao_especial_picanha_na_chapa", name: "Picanha na Chapa", description: "400g de picanha acebolada e 400g de batata frita. Acompanha molho, pãozinho e farofa.", price: 75.00, imageURL: "https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80", category: "porcoes_especiais", isVegetarian: false, isSpicy: false },
    { id: "porcao_especial_file_mignon_na_chapa", name: "Filé Mignon na Chapa", description: "400g de filé mignon, 400g de batata frita ondulada e queijo coalho. Acompanha molho, pãozinho e farofa.", price: 80.00, imageURL: "https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80", category: "porcoes_especiais", isVegetarian: false, isSpicy: false },
    { id: "porcao_especial_especial_do_chefe", name: "Especial do Chefe", description: "200g de alcatra acebolada, 200g de picanha acebolada, 400g de batata ondulada. Acompanha molho, pão de alho e farofa.", price: 75.00, imageURL: "https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80", category: "porcoes_especiais", isVegetarian: false, isSpicy: false },
    { id: "porcao_especial_combo_da_casa", name: "Combo da Casa", description: "400g de calabresa (ou carne por +R$8,00), 400g de batata, dois mini hambúrgueres com molho verde, alface, tomate e hambúrguer caseiro. Acompanha molho verde.", price: 72.00, imageURL: "https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80", category: "porcoes_especiais", isVegetarian: false, isSpicy: false },
    { id: "porcao_especial_torre_de_batatas", name: "Torre de Batatas", description: "700g de batata, bacon em tiras, calabresa, requeijão (ou cheddar) e queijo mussarela.", price: 60.00, imageURL: "https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80", category: "porcoes_especiais", isVegetarian: false, isSpicy: false },
    // Sobremesas
    { id: "sobremesa_brownie_do_chefe", name: "Brownie do Chefe", description: "Brownie de chocolate com três bolas de sorvete de creme e calda de chocolate", price: 20.00, imageURL: "https://images.unsplash.com/photo-1551024601-bec78aea704b?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80", category: "sobremesas", isVegetarian: true, isSpicy: false },
    { id: "sobremesa_petit_gateu", name: "Petit Gateau", description: "Petit gateau de chocolate ou doce de leite com três bolas de sorvete", price: 25.00, imageURL: "https://images.unsplash.com/photo-1551024601-bec78aea704b?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80", category: "sobremesas", isVegetarian: true, isSpicy: false }
];

// <<< NOVO >>> DADOS PARA IMAGENS DA GALERIA
const galleryImages = [
    {
        id: "gallery_ambiente_principal",
        title: "Ambiente Principal",
        description: "Nossa área de jantar principal com decoração retrô dos anos 80 e 90",
        imageURL: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80",
        order: 1,
        isActive: true
    },
    {
        id: "gallery_bar_retro",
        title: "Bar Retrô",
        description: "Bar temático com drinks especiais e ambiente nostálgico",
        imageURL: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80",
        order: 2,
        isActive: true
    },
    {
        id: "gallery_terraco",
        title: "Terraço",
        description: "Área externa com vista para a cidade e decoração vintage",
        imageURL: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80",
        order: 3,
        isActive: true
    },
    {
        id: "gallery_sala_privativa",
        title: "Sala Privativa",
        description: "Espaço reservado para eventos e comemorações especiais",
        imageURL: "https://images.unsplash.com/photo-1551632436-cbf8dd35adfa?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80",
        order: 4,
        isActive: true
    },
    {
        id: "gallery_cozinha_aberta",
        title: "Cozinha Aberta",
        description: "Cozinha visível para os clientes acompanharem o preparo dos pratos",
        imageURL: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80",
        order: 5,
        isActive: true
    },
    {
        id: "gallery_entrada",
        title: "Entrada",
        description: "Recepção com decoração temática e atmosfera acolhedora",
        imageURL: "https://images.unsplash.com/photo-1552566626-52f8b828add9?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80",
        order: 6,
        isActive: true
    },
    {
        id: "gallery_detalhes_decorativos",
        title: "Detalhes Decorativos",
        description: "Elementos decorativos que remetem aos anos 80 e 90",
        imageURL: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80",
        order: 7,
        isActive: true
    }
];

// Função principal para popular todo o banco de dados
async function seedDatabase() {
    try {
        // 1. Adiciona as Categorias
        console.log('Iniciando o cadastro de categorias...');
        const categoriesCollection = db.collection('categories');
        for (const category of categoriesToSeed) {
            const { id, ...data } = category;
            await categoriesCollection.doc(id).set(data);
            console.log(`✅ Categoria adicionada: ${category.name}`);
        }
        console.log('🚀 Categorias cadastradas com sucesso!');

        // 2. Adiciona a Configuração Geral
        console.log('\nIniciando o cadastro da configuração geral...');
        await db.collection('configuration').doc('appSettings').set(initialConfig);
        console.log('🚀 Configuração geral cadastrada com sucesso!');

        // 3. Adiciona os Itens do Cardápio
        console.log('\nIniciando o cadastro de itens do cardápio...');
        const menuItemsCollection = db.collection('menuItems');
        for (const item of menuItems) {
            const { id, ...data } = item; 
            await menuItemsCollection.doc(id).set(data);
            console.log(`✅ Item adicionado: ${item.name}`);
        }
        console.log('🚀 Itens do cardápio cadastrados com sucesso!');

        // 4. Adiciona as Imagens da Galeria
        console.log('\nIniciando o cadastro das imagens da galeria...');
        const galleryCollection = db.collection('galleryImages');
        for (const image of galleryImages) {
            const { id, ...data } = image;
            await galleryCollection.doc(id).set(data);
            console.log(`✅ Imagem da galeria adicionada: ${image.title}`);
        }
        console.log('🚀 Imagens da galeria cadastradas com sucesso!');

        console.log('\n\n🎉 Banco de dados populado com sucesso!');

    } catch (error) {
        console.error("❌ Erro ao popular o banco de dados:", error);
    }
}

// Executa a função principal
seedDatabase();