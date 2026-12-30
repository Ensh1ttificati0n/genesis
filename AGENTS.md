# GENESIS — instruções permanentes

## Retomar sem perder contexto
- Antes de qualquer mudança, leia **o comentário integral no topo de index.html**, GPT.md (espelho exato), docs/PLAN.md e docs/CONTEXT.md. Consulte a tarefa pertinente de docs/ROADMAP.md. Esses são os documentos atuais; o antigo plano Godot é histórico.
- Verifique HEAD, branch, versão e mudanças feitas pelo responsável. Não use uma memória antiga como fonte de verdade e não despeje todos os arquivos no contexto sem necessidade. Leia código e logs relevantes.
- Registre novas ideias no plano e na memória resumida; diferencie planejamento/implementação/validação. Trabalhe em uma tarefa por vez e somente no escopo autorizado. Não altere mecânicas funcionais sem aprovação.
- A stack da Alpha é Electron + HTML5 Canvas; núcleo único autocontido em index.html. Não retorne a Godot nem mude a estrutura sem decisão explícita.
- Em versões novas, atualize package.json e package-lock.json, memória espelhada, banner e novidades.txt; documentação somente não exige bump. Execute npm test e testes relevantes; nunca invente resultados. Atualize CONTEXT, ROADMAP e CHANGELOG por necessidade real.
- Upload manual por padrão; o responsável pode autorizar sincronia direta no GitHub. Não faça push/PR/merge/publicação sem autorização explícita; não reescreva histórico compartilhado. Preserve arquivos e alterações existentes. Nunca versione segredos, saves privados ou artefatos de build.
- Um plano assume status TODO até realmente implementado e verificado. Ao encerrar, registre o próximo passo e impedimentos para uma nova sessão.
