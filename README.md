# Mão Certa — Marketplace de Serviços

Landing page responsiva inspirada na identidade visual do material de divulgação do Mão Certa:
- Preto + amarelo como cores principais
- Profissionais verificados
- Categorias de serviços
- Busca por nome, serviço e localização, com acesso direto ao perfil quando há um único resultado
- Cards de profissionais
- Fluxo "Encontre → Compare → Contrate"
- Área para cadastro de profissionais
- Modal de demonstração
- Filtros por categoria

## Como abrir

1. Extraia o ZIP.
2. Abra `index.html` no navegador.
3. Para editar, use VS Code.

## Estrutura

- `index.html` — estrutura da página
- `css/style.css` — visual e responsividade
- `js/script.js` — filtros, busca e modais
- `assets/` — imagens e materiais

## Cadastro de profissionais (protótipo)

O formulário permite cadastrar nome, profissão, cidade, WhatsApp e descrição do serviço. O novo perfil aparece na lista com um botão que abre uma conversa no WhatsApp e fica salvo no armazenamento local do navegador, inclusive após atualizar a página. Perfis antigos sem número podem ser atualizados pelo botão "Adicionar WhatsApp". Clientes podem enviar uma nota de 1 a 5 estrelas e um comentário; a média e as avaliações aparecem no perfil. Esses dados ficam salvos apenas no navegador e não têm verificação de identidade. Para compartilhar perfis e avaliações com outros dispositivos, é necessário conectar um backend ou banco de dados. Os perfis de exemplo não têm contatos reais cadastrados.

## Próxima etapa para transformar em marketplace real

1. Login/cadastro de cliente e profissional.
2. Banco de dados de usuários e serviços.
3. Busca real por cidade/categoria.
4. Página individual do profissional.
5. Fotos/portfólio.
6. Avaliações.
7. Solicitação de orçamento.
8. Chat ou contato.
9. Painel do profissional.
10. Backend com Firebase ou Supabase.
