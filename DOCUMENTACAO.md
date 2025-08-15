# 📚 Documentação do Website Bistrô Retrô

## 🏠 Landing Page (`/`)

### Funcionalidades Principais

#### 1. **Navegação Responsiva**

- **Menu Desktop**: Navegação horizontal com links para todas as seções
- **Menu Mobile**: Menu hambúrguer com navegação vertical
- **Seções**: Cardápio, Serviços, Galeria, Sobre Nós, Contato
- **Botão Flutuante**: "Pedir Agora" sempre visível para acesso rápido ao cardápio

#### 2. **Hero Section**

- **Imagem Principal**: Foto do ambiente do restaurante
- **Título**: "Bistrô Retrô" com destaque visual
- **Descrição**: Texto de boas-vindas com emoji
- **Call-to-Actions**:
  - Botão "Fazer um pedido" (leva ao cardápio)
  - Botão "Reservar" (scroll para seção de contato)

#### 3. **Seção de Serviços**

- **3 Cards**: Alta gastronomia, Entrega em casa, Conforto e qualidade
- **Animações**: Efeitos de hover com elevação dos cards
- **Ícones**: Imagens representativas para cada serviço

#### 4. **Seção Sobre Nós**

- **Layout**: Grid responsivo com texto e imagem
- **Conteúdo**: Descrição do conceito retrô dos anos 80/90
- **Imagem**: Foto ilustrativa do ambiente

#### 5. **Galeria de Imagens**

- **Fonte de Dados**: Firebase (coleção `galleryImages`)
- **Funcionalidades**:
  - Carregamento dinâmico das imagens
  - Fallback para imagens estáticas se não houver dados
  - Hover com informações da imagem
  - Ordenação por campo `order`
  - Filtro por campo `isActive`
- **Botão "Ver mais"**: Link para galeria completa ou instrução para admin

#### 6. **Footer/Contato**

- **Informações**: Logo, links rápidos, dados de contato
- **Horários**: Segunda a Domingo com horários específicos
- **Endereço**: Rua Padre Roque Gonzales - Em frente à praça - Tunápolis, SC
- **Telefone**: (49) 99160-3215
- **Email**: contato@bistrorretro.com
- **Link Admin**: "Sou administrador" para acesso ao painel

---

## 🍕 Página do Cardápio (`/cardapio`)

### Funcionalidades Principais

#### 1. **Sistema de Categorias**

- **Fonte**: Firebase (coleção `categories`)
- **Navegação**:
  - Sidebar desktop com categorias
  - Dropdown mobile para seleção
- **Ordenação**: Por campo `order`

#### 2. **Gerenciamento de Itens**

- **Fonte**: Firebase (coleção `menuItems`)
- **Tipos de Item**:
  - **Itens Simples**: Preço fixo, quantidade ajustável
  - **Pizzas**: Sistema de sabores múltiplos, tamanhos, bordas
  - **Itens com Adicionais**: Preço base + valor adicional opcional

#### 3. **Sistema de Pizzas**

- **Tamanhos**: Broto, Média, Grande
- **Preços**: Configuráveis no painel admin
- **Sabores**: Até 4 sabores por pizza
- **Bordas**: Opcionais com preço adicional
- **Cálculo**: Preço base + maior adicional + borda

#### 4. **Carrinho de Compras**

- **Funcionalidades**:
  - Adicionar/remover itens
  - Ajustar quantidades
  - Persistência no localStorage
  - Cálculo automático de totais
  - Botão para esvaziar carrinho

#### 5. **Sistema de Entrega**

- **Opções**: Retirar no local ou entrega
- **Taxas**: Configuráveis por bairro/local
- **Endereço**: Campo de texto para rua/número/complemento
- **Cálculo**: Subtotal + taxa de entrega = total final

#### 6. **Finalização do Pedido**

- **WhatsApp**: Geração automática de mensagem
- **Formato**: Lista organizada com itens, quantidades e preços
- **Informações**: Tipo de pedido, endereço (se entrega), total
- **Telefone**: Configurável no painel admin

#### 7. **Modais Interativos**

- **Modal de Pizza**: Seleção de tamanho, sabores e bordas
- **Modal de Opções**: Para itens com adicionais
- **Modal do Carrinho**: Visualização completa e finalização

---

## 🔐 Painel Administrativo (`/admin`)

### Sistema de Autenticação

#### 1. **Login**

- **Método**: Firebase Authentication
- **Campos**: Email e senha
- **Validação**: Verificação de credenciais
- **Feedback**: Toast notifications para sucesso/erro

### Dashboard Principal

#### 1. **Configurações Gerais**

- **Telefone de Contato**: Número para WhatsApp
- **Preços de Borda**: Valor adicional para bordas de pizza
- **Sabores de Borda**: Lista separada por vírgulas
- **Preços Padrão de Pizza**: Broto, Média, Grande
- **Entrega Grátis Global**: Ativa/desativa para todos os locais

#### 2. **Gerenciamento de Taxas de Entrega**

- **Adicionar Local**: Nome do bairro e taxa
- **Editar Taxa**: Modificar valor existente
- **Entrega Grátis**: Checkbox para isentar taxa específica
- **Exclusão**: Remover local com confirmação

#### 3. **Gerenciamento da Galeria**

- **Adicionar Imagem**: Título, descrição, arquivo, ordem
- **Editar**: Modificar dados existentes
- **Ordenação**: Campo numérico para sequência
- **Status**: Ativar/desativar imagens
- **Exclusão**: Remover com confirmação

#### 4. **Gerenciamento de Categorias**

- **Criar**: Nome, ID único, ordem de exibição
- **Editar**: Modificar dados existentes
- **Exclusão**: Remover com confirmação
- **Validação**: ID obrigatório e único

#### 5. **Gerenciamento de Itens do Menu**

- **Tipos**:
  - **Itens Simples**: Nome, descrição, categoria, preço, imagem
  - **Pizzas**: Sem preço fixo (usa preços padrão)
  - **Itens com Adicionais**: Preço base + adicional opcional
- **Campos**:
  - Informações básicas (nome, descrição, categoria)
  - Imagem (upload para Firebase Storage)
  - Preços e condições
  - Flags (vegetariano, picante, ilustrativo)
- **Validações**:
  - Tamanho máximo de imagem (5MB)
  - Campos obrigatórios
  - Categoria válida

### Funcionalidades Técnicas

#### 1. **Firebase Integration**

- **Firestore**: Banco de dados para todas as entidades
- **Storage**: Upload e gerenciamento de imagens
- **Authentication**: Sistema de login seguro

#### 2. **Real-time Updates**

- **Listeners**: Atualizações automáticas via `onSnapshot`
- **Sincronização**: Dados sempre atualizados em tempo real

#### 3. **Upload de Imagens**

- **Processo**: Seleção → Preview → Upload → URL
- **Organização**: Pastas por usuário e tipo
- **Validação**: Tamanho e formato

#### 4. **Sistema de Notificações**

- **Toast**: Feedback visual para todas as ações
- **Estados**: Loading, sucesso, erro
- **Dismiss**: Controle manual de notificações

#### 5. **Modais de Confirmação**

- **Componente**: `ConfirmationModal` reutilizável
- **Casos**: Exclusão de itens, categorias, imagens, logout
- **Personalização**: Textos e cores configuráveis

---

## 🛠️ Como Usar Cada Funcionalidade

### Para Clientes (Landing Page + Cardápio)

#### 1. **Navegar pelo Site**

- Use o menu superior para acessar diferentes seções
- Clique em "Cardápio" para ver o menu completo
- Use o botão flutuante "Pedir Agora" para acesso rápido

#### 2. **Fazer um Pedido**

- **Navegar por Categorias**: Use a sidebar (desktop) ou dropdown (mobile)
- **Adicionar Itens**: Clique em "Adicionar" para cada item desejado
- **Pizzas**: Escolha tamanho, sabores (até 4) e borda opcional
- **Itens com Adicionais**: Marque checkbox se quiser o adicional
- **Ver Carrinho**: Botão flutuante mobile ou header desktop

#### 3. **Finalizar Pedido**

- **Tipo**: Escolha entre retirar no local ou entrega
- **Se Entrega**:
  1. Selecione seu bairro/local
  2. Digite rua, número e complemento
- **Revisar**: Confirme itens, quantidades e total
- **Enviar**: Clique em "Fazer Pedido via WhatsApp"

### Para Administradores

#### 1. **Acessar o Painel**

- Vá para `/admin` ou clique em "Sou administrador" no footer
- Faça login com email e senha cadastrados

#### 2. **Configurar o Sistema**

- **Configurações Gerais**: Telefone, preços de pizza, bordas
- **Taxas de Entrega**: Adicione bairros e valores
- **Entrega Grátis**: Ative globalmente ou por local específico

#### 3. **Gerenciar Conteúdo**

- **Categorias**: Crie e organize as seções do menu
- **Itens**: Adicione produtos com imagens e preços
- **Galeria**: Upload de fotos do ambiente
- **Imagens**: Máximo 5MB, formatos de imagem aceitos

#### 4. **Operações Comuns**

- **Adicionar Item**: Botão "Adicionar Item" → Preencher formulário
- **Editar**: Clique no ícone de edição (lápis)
- **Excluir**: Clique no ícone de lixeira → Confirme
- **Upload**: Selecione arquivo → Preview → Salve

#### 5. **Dicas de Uso**

- **IDs de Categoria**: Use underscores (ex: `pizzas_salgadas`)
- **Ordem de Exibição**: Números menores aparecem primeiro
- **Imagens**: Sempre marque como "ilustrativa" se necessário
- **Preços de Pizza**: Configure valores padrão para novos itens

---

## 🔧 Estrutura Técnica

### Tecnologias Utilizadas

- **Frontend**: Next.js 13+ com App Router
- **Estilização**: Tailwind CSS
- **Animações**: Framer Motion
- **Backend**: Firebase (Firestore, Storage, Auth)
- **Deploy**: Vercel (recomendado)

### Estrutura de Dados

- **menuItems**: Itens do cardápio
- **categories**: Categorias de organização
- **galleryImages**: Imagens da galeria
- **deliveryFees**: Taxas de entrega por local
- **configuration**: Configurações gerais da aplicação

### Segurança

- **Autenticação**: Firebase Auth com email/senha
- **Autorização**: Controle de acesso por usuário
- **Validação**: Campos obrigatórios e formatos
- **Storage**: Organização por usuário para isolamento

---

## 📱 Responsividade

### Breakpoints

- **Mobile**: < 768px (menu hambúrguer, cards empilhados)
- **Tablet**: 768px - 1024px (layout intermediário)
- **Desktop**: > 1024px (sidebar, grid completo)

### Adaptações

- **Navegação**: Menu colapsável em mobile
- **Layout**: Grid responsivo para cards
- **Modais**: Tamanho adaptativo para diferentes telas
- **Touch**: Otimizações para dispositivos touch

---

## 🚀 Melhorias Futuras

### Funcionalidades Sugeridas

- **Sistema de Pedidos**: Integração com WhatsApp Business API
- **Gestão de Estoque**: Controle de disponibilidade
- **Relatórios**: Vendas, itens mais pedidos
- **Múltiplos Usuários**: Sistema de permissões
- **Backup**: Exportação/importação de dados
- **SEO**: Meta tags e otimizações
- **PWA**: Instalação como aplicativo

### Otimizações Técnicas

- **Cache**: Implementar SWR ou React Query
- **Lazy Loading**: Carregamento sob demanda de imagens
- **Compressão**: Otimização de imagens automática
- **CDN**: Distribuição global de conteúdo
- **Analytics**: Métricas de uso e performance

---

_Documentação criada para o website Bistrô Retrô - Versão 1.0_
_Desenvolvido por Matheus Fernandes_
