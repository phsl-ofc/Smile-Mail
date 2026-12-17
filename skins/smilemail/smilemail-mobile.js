(() => {
  'use strict';
  const text = window.smilemailText || ((english, portuguese) => document.documentElement.lang.startsWith('pt') ? portuguese : english);
  function init() {
    if (document.documentElement.matches('.iframe,.sm-compose-embedded') || document.body.classList.contains('task-login')) return;
    const media = matchMedia('(max-width:768px)');
    const body = document.body;
    const menu = document.querySelector('#layout-menu');
    const taskmenu = document.querySelector('#taskmenu');
    const moves = [];
    const move = (node, destination) => {
      if (!node || !destination || moves.some(item => item.node === node)) return;
      const home = document.createComment('mobile control home'); node.before(home);
      moves.push({node, home}); destination.append(node);
    };
    let opener;
    const backdrop = document.createElement('button');
    backdrop.type = 'button'; backdrop.className = 'sm-mobile-backdrop'; backdrop.hidden = true;
    backdrop.setAttribute('aria-label', text('Close menu', 'Fechar menu')); backdrop.tabIndex = -1;
    document.body.append(backdrop);
    const closeMenu = (focus = false) => {
      body.classList.remove('sm-mobile-menu-open'); backdrop.hidden = true;
      menu?.removeAttribute('aria-modal'); menu?.removeAttribute('role');
      document.querySelectorAll('.sm-mobile-menu-inert').forEach(node => {node.inert = false; node.classList.remove('sm-mobile-menu-inert');});
      document.querySelectorAll('a.task-menu-button').forEach(node => node.setAttribute('aria-expanded', 'false'));
      if (focus) opener?.focus();
    };
    const openMenu = button => {
      if (!menu) return;
      opener = button; body.classList.add('sm-mobile-menu-open'); backdrop.hidden = false;
      menu.setAttribute('role', 'dialog'); menu.setAttribute('aria-modal', 'true'); menu.setAttribute('aria-label', text('Mail menu', 'Menu do e-mail'));
      document.querySelectorAll('#layout-list,#layout-content,#layout-sidebar,#sm-app-header').forEach(node => {
        if (!node.inert && !node.contains(menu)) {node.inert = true; node.classList.add('sm-mobile-menu-inert');}
      });
      button.setAttribute('aria-expanded', 'true');
      (menu.querySelector('.cancel') || menu.querySelector('a'))?.focus();
    };
    backdrop.addEventListener('click', () => closeMenu(true));
    document.addEventListener('click', e => {
      if (!media.matches) return;
      const trigger = e.target.closest('a.task-menu-button,body.task-mail.action-none a.back-sidebar-button');
      if (trigger) {e.preventDefault(); e.stopImmediatePropagation(); openMenu(trigger); return;}
      if (e.target.closest('#layout-menu .cancel')) {e.preventDefault(); e.stopImmediatePropagation(); closeMenu(true); return;}
      const link = e.target.closest('#taskmenu a');
      if (link) {
        if (link.matches('.theme')) e.preventDefault();
        closeMenu(link.matches('.theme,.about'));
      }
    }, true);
    document.addEventListener('keydown', e => {
      if (!body.classList.contains('sm-mobile-menu-open')) return;
      if (e.key === 'Escape') {e.preventDefault(); closeMenu(true); return;}
      if (e.key !== 'Tab') return;
      const controls = [...menu.querySelectorAll('a[href],button,[tabindex="0"]')].filter(node => node.getBoundingClientRect().width && !node.disabled);
      const first = controls[0], last = controls.at(-1);
      if (e.shiftKey && document.activeElement === first) {e.preventDefault(); last?.focus();}
      else if (!e.shiftKey && document.activeElement === last) {e.preventDefault(); first?.focus();}
    });
    const drawerBrand = document.createElement('span'); drawerBrand.className = 'sm-mobile-drawer-brand'; drawerBrand.textContent = 'Smile Mail';
    menu?.querySelector('.popover-header img')?.after(drawerBrand);
    const inbox = body.matches('.task-mail.action-none');
    let mobileCompose;
    const ensureComposeButton = () => {
      const pane = inbox && document.querySelector('#layout-list');
      const source = taskmenu?.querySelector('a.compose');
      if (!pane || !source || pane.querySelector('.floating-action-buttons a.compose')) return;
      mobileCompose = document.createElement('div');
      mobileCompose.className = 'floating-action-buttons sm-mobile-compose-fab';
      const button = document.createElement('a'); button.className = 'button compose'; button.href = source.href;
      const label = source.querySelector('.inner')?.textContent.trim() || source.title || text('Compose', 'Escrever');
      button.setAttribute('aria-label', label); button.title = label;
      const text = document.createElement('span'); text.className = 'inner'; text.textContent = label;
      button.append(text);
      button.addEventListener('click', e => {e.preventDefault(); e.stopPropagation(); source.click();});
      mobileCompose.append(button); pane.append(mobileCompose);
    };
    const searchbar = inbox ? document.querySelector('#layout-list>.searchbar') : null;
    const search = searchbar?.querySelector('input[name="_q"]');
    const originalPlaceholder = search?.placeholder;
    const unreadSource = searchbar?.querySelector('a.unread');
    const unread = document.createElement('a'); unread.className = 'sm-mobile-unread'; unread.href = '#';
    const unreadText = document.createElement('span'); unreadText.className = 'inner'; unreadText.textContent = text('Unread', 'Não lidas'); unread.append(unreadText);
    unread.addEventListener('click', e => {e.preventDefault(); unreadSource?.click(); unread.classList.toggle('selected', !!unreadSource?.classList.contains('selected'));});
    const readingHeader = body.matches('.task-mail:not(.action-compose)') ? document.querySelector('#layout-content>.header') : null;
    const readingTools = document.createElement('div'); readingTools.className = 'sm-mobile-reading-tools toolbar';
    const replyBar = document.createElement('div'); replyBar.className = 'sm-mobile-reply-bar';
    const replyTarget = document.querySelector('#message-content') || document.querySelector('#layout-content');
    for (const [label, selector] of [
      [text('Reply','Responder'), '.toolbar a.reply:not(.all):not(.reply-all)'],
      [text('Reply all','Responder a todos'), '.toolbar a.reply-all,.toolbar a.reply.all'],
      [text('Forward','Encaminhar'), '.toolbar a.forward'],
    ]) {
      const button = document.createElement('button'); button.type = 'button'; button.textContent = label;
      button.addEventListener('click', () => document.querySelector(selector)?.click()); replyBar.append(button);
    }
    const compose = body.matches('.task-mail.action-compose');
    const composeHeader = compose ? document.querySelector('#layout-content>.header') : null;
    const composeTitle = composeHeader?.querySelector('.header-title');
    const originalComposeTitle = composeTitle?.textContent;
    const composeTools = document.createElement('div'); composeTools.className = 'sm-mobile-compose-tools toolbar';
    const composeBack = document.createElement('button'); composeBack.type = 'button'; composeBack.className = 'sm-mobile-compose-back'; composeBack.setAttribute('aria-label', text('Back','Voltar'));
    composeBack.addEventListener('click', () => window.rcmail?.command('cancel'));
    const attach = document.createElement('button'); attach.type = 'button'; attach.className = 'sm-mobile-attach'; attach.setAttribute('aria-label', text('Attach file','Anexar arquivo'));
    attach.addEventListener('click', () => document.querySelector('#compose-attachments .upload-form button.attach')?.click());
    const apply = () => {
      closeMenu(); body.classList.toggle('sm-mobile-shell', media.matches);
      if (!media.matches) {
        for (const {node, home} of moves.reverse()) {home.after(node); home.remove();} moves.length = 0;
        readingTools.remove(); replyBar.remove(); composeTools.remove(); composeBack.remove(); unread.remove();
        mobileCompose?.remove(); mobileCompose = null;
        if (search) search.placeholder = originalPlaceholder;
        if (composeTitle) composeTitle.textContent = originalComposeTitle;
        return;
      }
      if (searchbar) {
        ensureComposeButton();
        move(document.querySelector('#messagelist-header a.task-menu-button'), searchbar);
        move(document.querySelector('button.sm-account'), searchbar);
        if (search) search.placeholder = text('Search in mail', 'Pesquisar no e-mail');
        if (unreadSource && taskmenu && !unread.isConnected) taskmenu.querySelector('a.mail')?.after(unread);
      }
      if (readingHeader) {
        readingHeader.append(readingTools);
        for (const selector of ['a.delete','a.markmessage']) {
          const link = readingHeader.querySelector('.toolbar:not(.sm-mobile-reading-tools) ' + selector);
          if (link) move(link.closest('li') || link, readingTools);
        }
        move(readingHeader.querySelector(':scope > a.toolbar-menu-button'), readingTools);
        replyTarget?.append(replyBar);
      }
      if (composeHeader) {
        if (composeTitle) composeTitle.textContent = text('Compose','Escrever');
        composeHeader.prepend(composeBack); composeHeader.append(composeTools);
        composeTools.append(attach);
        const send = document.querySelector('.content-frame-navigation a.send');
        if (send) move(send, composeTools);
      }
    };
    apply(); media.addEventListener('change', apply);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true}); else init();
})();
