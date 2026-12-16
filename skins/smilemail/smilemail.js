(() => {
  'use strict';
  const text = (english, portuguese) => document.documentElement.lang.toLowerCase().startsWith('pt') ? portuguese : english;
  window.smilemailText = text;
  function init() {
    const labels = [
      ['.sm-navigation-toggle', 'Collapse menu', 'Recolher menu'],
      ['.sm-header-tools', 'Account and appearance', 'Conta e aparência'],
      ['.sm-help', 'About webmail', 'Sobre o webmail'],
      ['.sm-appearance', 'Change appearance', 'Alterar aparência'],
      ['.sm-settings', 'Quick settings', 'Configurações rápidas'],
      ['.sm-account', 'Account', 'Conta'],
    ];
    labels.forEach(([selector, english, portuguese]) => {
      const node = document.querySelector(selector);
      if (node) {node.setAttribute('aria-label', text(english, portuguese)); if (node.tagName === 'BUTTON') node.title = text(english, portuguese);}
    });
    document.querySelector('#messagelist-header .header-title')?.classList.add('all-sizes');
    document.querySelectorAll('#taskmenu a,.header a,.searchbar a').forEach(link => {
      const label = link.querySelector('.inner')?.textContent.trim() || link.title;
      if (label) {
        if (!link.hasAttribute('title')) link.title = label;
        if (!link.hasAttribute('aria-label')) link.setAttribute('aria-label', label);
      }
    });
    const themeButton = document.querySelector('#taskmenu a.theme');
    if (themeButton) {
      const syncThemeLabel = () => {
        const label = themeButton.querySelector('.inner')?.textContent.trim();
        if (label) {themeButton.title = label; themeButton.setAttribute('aria-label', label);}
      };
      syncThemeLabel();
      new MutationObserver(syncThemeLabel).observe(themeButton, {childList:true, subtree:true, characterData:true});
    }
    const account = document.querySelector('.header-title.username');
    if (account) account.title = account.textContent.trim();
    const accountName = document.querySelector('.sm-account-name');
    const avatar = document.querySelector('.sm-account-avatar');
    if (accountName && avatar) {
      const name = accountName.textContent.trim();
      avatar.textContent = name.includes('@') ? name.slice(0, 1).toUpperCase() : name.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase();
      accountName.parentElement.title = name;
    }
    const search = document.querySelector('.searchbar input[name="_q"]');
    if (search) search.spellcheck = false;
    const messageList = document.querySelector('#messagelist');
    if (messageList) {
      const desktopSelection = matchMedia('(min-width:769px)');
      const showSelection = () => messageList.classList.toggle('withselection', desktopSelection.matches);
      showSelection(); desktopSelection.addEventListener('change', showSelection);
      const senderInitials = () => messageList.querySelectorAll('td.subject').forEach(cell => {
        const sender = cell.querySelector('.fromto')?.textContent.trim();
        if (!sender) return;
        cell.dataset.smAvatar = sender.slice(0, 1).toLocaleUpperCase();
        cell.dataset.smAvatarTone = String([...sender].reduce((n, c) => n + c.codePointAt(0), 0) % 6);
      });
      senderInitials();
      new MutationObserver(senderInitials).observe(messageList, {childList:true, subtree:true});
    }
    const menu = document.querySelector('#taskmenu');
    const folders = document.querySelector('body.task-mail.action-none #folderlist-content');
    const sidebar = folders?.parentElement;
    const menuHome = menu?.parentElement;
    if (menu && folders && sidebar && menuHome) {
      const desktop = matchMedia('(min-width:769px)');
      const placeNavigation = () => {
        document.body.classList.toggle('sm-unified-nav', desktop.matches);
        sidebar.classList.toggle('sm-mail-navigation', desktop.matches);
        if (desktop.matches) {
          sidebar.append(menu);
          const after = menu.querySelector('a.mail');
          after ? after.after(folders) : menu.prepend(folders);
        } else {
          menuHome.append(menu);
          const after = menu.querySelector('a.mail');
          after ? after.after(folders) : menu.prepend(folders);
        }
      };
      placeNavigation();
      desktop.addEventListener('change', placeNavigation);
    }
    const toggle = document.querySelector('.sm-navigation-toggle');
    toggle?.addEventListener('click', () => {
      const collapsed = document.body.classList.toggle('sm-nav-collapsed');
      toggle.setAttribute('aria-expanded', String(!collapsed));
      toggle.setAttribute('aria-label', collapsed ? text('Expand menu', 'Expandir menu') : text('Collapse menu', 'Recolher menu'));
      window.dispatchEvent(new Event('resize'));
    });
    document.querySelectorAll('[data-sm-command]:not(.sm-settings)').forEach(button => {
      button.addEventListener('click', () => document.querySelector('#taskmenu a.' + button.dataset.smCommand)?.click());
    });
    const accountButton = document.querySelector('button.sm-account');
    if (accountButton && accountName) {
      const panel = document.createElement('div');
      panel.id = 'sm-account-menu'; panel.hidden = true; panel.role = 'region';
      panel.setAttribute('aria-label', text('Your account', 'Sua conta'));
      const picture = avatar.cloneNode(true);
      const email = document.createElement('p'); email.textContent = accountName.textContent.trim();
      const logout = document.createElement('button'); logout.type = 'button'; logout.textContent = text('Sign out', 'Sair da conta');
      logout.addEventListener('click', () => document.querySelector('#taskmenu a.logout')?.click());
      panel.append(picture, email, logout); document.body.append(panel);
      const close = () => {panel.hidden = true; accountButton.setAttribute('aria-expanded', 'false');};
      accountButton.addEventListener('click', () => {
        email.textContent = accountName.textContent.trim();
        picture.textContent = avatar.textContent;
        panel.hidden = !panel.hidden;
        accountButton.setAttribute('aria-expanded', String(!panel.hidden));
      });
      document.addEventListener('click', e => {if (!panel.contains(e.target) && !accountButton.contains(e.target)) close();});
      document.addEventListener('keydown', e => {if (e.key === 'Escape' && !panel.hidden) {close(); accountButton.focus();}});
    }
    const topTemplate = document.querySelector('#sm-mail-top-template');
    const listHeader = document.querySelector('body.task-mail.action-none #messagelist-header');
    if (topTemplate && listHeader) {
      const controls = listHeader.querySelector('.toolbar');
      const selection = topTemplate.content.querySelector('.sm-select-all').cloneNode(true);
      const checkbox = selection.querySelector('input');
      selection.title = checkbox.ariaLabel = text('Select messages on this page', 'Selecionar mensagens desta página');
      if (controls?.tagName === 'UL') {
        const item = document.createElement('li'); item.setAttribute('role', 'presentation');
        item.append(selection); controls.prepend(item);
      } else controls?.prepend(selection);
      controls?.setAttribute('role', 'toolbar');
      controls?.setAttribute('aria-label', text('Inbox actions', 'Ações da caixa de entrada'));
      const selectMenu = controls?.querySelector('a.select');
      const refresh = listHeader.querySelector('a.refresh');
      if (refresh && selectMenu) {
        if (controls.tagName === 'UL') {
          const item = document.createElement('li'); item.setAttribute('role', 'presentation');
          item.append(refresh); selectMenu.closest('li').after(item);
        } else selectMenu.after(refresh);
      }
      const pagination = listHeader.parentElement.querySelector(':scope > .pagenav');
      if (pagination) {
        const paginationHome = document.createComment('native pagination');
        pagination.before(paginationHome);
        const desktop = matchMedia('(min-width:769px)');
        const placePagination = () => desktop.matches ? listHeader.append(pagination) : paginationHome.after(pagination);
        placePagination(); desktop.addEventListener('change', placePagination);
      }
      const syncSelection = () => {
        const list = window.rcmail?.message_list;
        const rows = [...(messageList?.querySelectorAll('tbody tr') || [])].filter(row => !row.hidden && !row.classList.contains('empty'));
        const selected = rows.filter(row => row.classList.contains('selected') || row.querySelector('input[type="checkbox"]:checked')).length;
        checkbox.disabled = !rows.length;
        checkbox.checked = !!rows.length && selected === rows.length;
        checkbox.indeterminate = selected > 0 && selected < rows.length;
        if (list?.selection?.length && !selected) checkbox.indeterminate = true;
      };
      checkbox.addEventListener('change', () => window.rcmail?.command(checkbox.checked ? 'select-all' : 'select-none', checkbox.checked ? 'page' : null));
      const bindSelection = () => window.rcmail?.message_list?.addEventListener('select', syncSelection);
      bindSelection(); window.rcmail?.addEventListener('init', bindSelection);
      if (messageList) new MutationObserver(syncSelection).observe(messageList, {subtree:true, childList:true, attributes:true, attributeFilter:['class','hidden','checked']});
      messageList?.addEventListener('change', syncSelection);
      syncSelection();

      const categories = topTemplate.content.querySelector('.sm-mail-categories').cloneNode(true);
      categories.setAttribute('aria-label', text('Mail folders', 'Pastas de e-mail'));
      const folderLabels = {inbox:['Inbox','Caixa de entrada'], drafts:['Drafts','Rascunhos'], sent:['Sent','Enviados'], junk:['Spam','Spam'], trash:['Trash','Lixeira']};
      Object.entries(folderLabels).forEach(([kind, names]) => {
        const heading = categories.querySelector('.sm-category-' + kind + ' .sm-category-heading');
        if (heading) heading.firstChild.textContent = text(...names) + ' ';
      });
      const scroller = listHeader.parentElement.querySelector('#messagelist-content');
      scroller?.before(categories);
      const normalize = text => String(text).normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
      const updateCategories = () => {
        const env = window.rcmail?.env || {};
        const mailboxes = env.mailboxes || {};
        const delimiter = env.delimiter || '/';
        const active = env.mailbox || 'INBOX';
        const available = Object.entries(mailboxes).filter(([, box]) => !box.virtual && !box.noselect).map(([key, box]) => [box.id || key, box]);
        const found = [];
        categories.querySelectorAll('.sm-category').forEach(link => {
          const names = link.dataset.smFolderNames.split(',').map(normalize);
          const configured = link.dataset.smFolderId || env[link.dataset.smFolderEnv];
          const kind = link.dataset.smFolderEnv.replace('_mailbox', '');
          const entry = available.find(([id]) => id === configured)
            || available.find(([, box]) => String(box.class || '').split(/\s+/).includes(kind))
            || available.find(([id, box]) => names.includes(normalize(id.split(delimiter).pop())) || names.includes(normalize(box.name)));
          const id = entry?.[0] || '';
          link.hidden = !id;
          if (!id) return;
          found.push(id); link.dataset.smFolder = id;
          link.href = window.rcmail.url('mail/list', {_mbox:id});
          if (active === id) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
          const badge = link.querySelector('.sm-category-count');
          const unread = Number(env.unread_counts?.[id]) || 0;
          badge.hidden = !unread;
          badge.textContent = unread ? String(unread) : '';
          const countLabel = link.dataset.smFolderEnv === 'drafts_mailbox' ? (unread === 1 ? text('draft','rascunho') : text('drafts','rascunhos')) : text('unread', unread === 1 ? 'não lida' : 'não lidas');
          link.setAttribute('aria-label', `${link.querySelector('.sm-category-heading').firstChild.textContent.trim()}${unread ? `, ${unread} ${countLabel}` : ''}`);
        });
        categories.hidden = !found.length || !!search?.value.trim();
      };
      categories.addEventListener('click', e => {
        const link = e.target.closest('[data-sm-folder]');
        if (!link || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button) return;
        e.preventDefault(); window.rcmail.command('list', link.dataset.smFolder);
      });
      ['init','listupdate','selectfolder','set-unread-count'].forEach(event => window.rcmail?.addEventListener(event, updateCategories));
      search?.addEventListener('input', updateCategories);
      updateCategories();
    }
    const footerTemplate = document.querySelector('#sm-mail-footer-template');
    const mailPane = document.querySelector('body.task-mail.action-none #layout-list');
    if (footerTemplate && mailPane) {
      const footer = footerTemplate.content.firstElementChild.cloneNode(true);
      mailPane.append(footer);
      const quota = document.querySelector('#quotadisplay');
      const quotaHome = document.createComment('native quota widget');
      quota?.before(quotaHome);
      const desktopFooter = matchMedia('(min-width:769px)');
      const placeQuota = () => {
        if (!quota) return;
        if (desktopFooter.matches) footer.querySelector('.sm-quota-slot').append(quota);
        else quotaHome.after(quota);
      };
      placeQuota(); desktopFooter.addEventListener('change', placeQuota);
      const progress = footer.querySelector('.sm-storage-progress');
      const storageLabel = footer.querySelector('.sm-storage-label');
      let quotaData;
      const updateStorage = data => {
        if (data) quotaData = data;
        const nativeCount = quota?.querySelector('.count');
        const label = quotaData?.title || nativeCount?.getAttribute('title') || '';
        const percent = quotaData?.percent;
        const hasPercent = quotaData?.total && percent != null && Number.isFinite(Number(percent));
        storageLabel.textContent = label || (hasPercent ? `${percent}% ${text('of storage used', 'do armazenamento utilizado')}` : text('Storage information unavailable', 'Armazenamento não informado'));
        progress.hidden = !hasPercent;
        if (hasPercent) {
          progress.value = Math.max(0, Math.min(100, Number(percent)));
          progress.setAttribute('aria-valuetext', storageLabel.textContent);
        }
      };
      window.rcmail?.addEventListener('setquota', updateStorage);
      updateStorage(window.rcmail?.env.quota_content);
    }
    const frame = document.querySelector('body.task-mail.action-none #messagecontframe');
    if (frame) {
      frame.addEventListener('load', () => {
        const src = frame.getAttribute('src') || '';
        const reading = !!src && !/watermark|blank|^about:/i.test(src);
        document.body.classList.toggle('sm-reading', reading);
      });
      document.querySelector('#layout-content>.header>.back-list-button')?.addEventListener('click', () => {
        document.body.classList.remove('sm-reading');
        window.rcmail?.message_list?.clear_selection();
      });
    }
    const attachments = document.querySelector('body.task-mail #message-content #attachment-list');
    if (attachments) {
      const section = attachments.closest('.sm-message-attachments');
      const heading = section?.querySelector('.sm-attachments-title');
      const headingLabel = heading?.textContent.trim() || text('Attachments', 'Anexos');
      const updateAttachments = () => {
        const items = [...attachments.children].filter(item => item.matches('li'));
        if (section) section.hidden = !items.length;
        if (heading) heading.textContent = `${headingLabel} (${items.length})`;
        const zip = document.querySelector('#message-header a.zipdownload');
        if (zip && section) section.querySelector('.sm-attachments-header').append(zip);
        items.forEach(item => {
          const link = item.querySelector('a.filename');
          if (!link) return;
          const name = link.querySelector('.attachment-name')?.textContent.trim() || link.textContent.trim();
          const extension = name.match(/\.([a-z0-9]{1,7})$/i)?.[1].toLowerCase() || 'file';
          item.dataset.smFileType = extension;
          if (!link.title) link.title = name;
          if (!link.querySelector('.sm-attachment-preview')) {
            const preview = document.createElement('span'); preview.className = 'sm-attachment-preview';
            preview.setAttribute('aria-hidden', 'true');
            const icon = document.createElement('span'); icon.className = 'sm-file-icon';
            const type = document.createElement('span'); type.className = 'sm-file-type'; type.textContent = extension.toUpperCase();
            preview.append(icon, type); link.prepend(preview);
          }
          if (item.classList.contains('no-menu') || item.querySelector('.sm-attachment-download')) return;
          const id = item.id.replace(/^attach/, '');
          if (!id || !Object.hasOwn(window.rcmail?.env.attachments || {}, id)) return;
          const download = document.createElement('button'); download.type = 'button'; download.className = 'sm-attachment-download';
          const label = window.rcmail?.gettext('download') || text('Download', 'Baixar');
          download.setAttribute('aria-label', `${label}: ${name}`); download.title = label;
          download.addEventListener('click', () => window.rcmail.command('download-attachment', id));
          item.append(download);
        });
      };
      updateAttachments();
      new MutationObserver(updateAttachments).observe(attachments, {childList:true,subtree:true});
      window.rcmail?.addEventListener('init', updateAttachments);
    }
    document.querySelectorAll('#message-header .suspicious-address-warning').forEach(warning => {
      if (warning.title) {warning.setAttribute('role', 'img'); warning.setAttribute('aria-label', warning.title); warning.tabIndex = 0;}
    });
    const messageBody = document.querySelector('body.task-mail #message-content');
    if (messageBody) {
      const replyActions = document.createElement('div'); replyActions.className = 'sm-message-reply-actions';
      replyActions.setAttribute('role', 'group'); replyActions.setAttribute('aria-label', text('Reply to this message', 'Responder a esta mensagem'));
      for (const [kind, selector, label] of [
        ['reply','.toolbar a.reply:not(.all):not(.reply-all)',text('Reply','Responder')],
        ['reply-all','.toolbar a.reply.all,.toolbar a.reply-all',text('Reply all','Responder a todos')],
        ['forward','.toolbar a.forward',text('Forward','Encaminhar')],
      ]) {
        const button = document.createElement('button'); button.type = 'button'; button.className = 'sm-reply-' + kind; button.textContent = label;
        button.addEventListener('click', () => {
          let source = document.querySelector(selector);
          try {if (!source && parent !== window) source = parent.document.querySelector(selector);} catch (_) {}
          if (source && !source.classList.contains('disabled')) source.click();
        });
        replyActions.append(button);
      }
      messageBody.append(replyActions);
    }
    const settingsButton = document.querySelector('.sm-settings');
    if (settingsButton) {
      const panel = document.createElement('aside'); panel.id = 'sm-quick-settings'; panel.hidden = true;
      panel.setAttribute('aria-labelledby', 'sm-quick-title');
      const header = document.createElement('div'); header.className = 'sm-quick-heading';
      const title = document.createElement('h2'); title.id = 'sm-quick-title'; title.textContent = text('Quick settings', 'Configurações rápidas');
      const closeButton = document.createElement('button'); closeButton.type = 'button'; closeButton.className = 'sm-quick-close'; closeButton.setAttribute('aria-label', text('Close', 'Fechar'));
      const allSettings = document.createElement('button'); allSettings.type = 'button'; allSettings.className = 'sm-all-settings'; allSettings.textContent = text('See all settings', 'Ver todas as configurações');
      header.append(title, closeButton); panel.append(header, allSettings);
      const close = (focus = false) => {panel.hidden = true; settingsButton.setAttribute('aria-expanded', 'false'); if (focus) settingsButton.focus();};
      allSettings.addEventListener('click', () => {close(); document.querySelector('#taskmenu a.settings')?.click();});
      closeButton.addEventListener('click', () => close(true));
      const fieldset = (label, choices, name, onChange) => {
        const group = document.createElement('fieldset'); const legend = document.createElement('legend'); legend.textContent = label; group.append(legend);
        choices.forEach(([value, label]) => {
          const row = document.createElement('label'); row.className = 'sm-quick-choice';
          const input = document.createElement('input'); input.type = 'radio'; input.name = name; input.value = value;
          const caption = document.createElement('span'); caption.textContent = label;
          input.addEventListener('change', () => {if (input.checked) onChange(value);}); row.append(input, caption); group.append(row);
        });
        panel.append(group); return group;
      };
      const density = fieldset(text('Density', 'Densidade'), [['default',text('Default','Padrão')],['comfortable',text('Comfortable','Confortável')],['compact',text('Compact','Compacta')]], 'sm-density', value => {
        document.documentElement.dataset.smDensity = value;
        try {localStorage.setItem('smilemail.density', value);} catch (_) {}
      });
      let savedDensity;
      try {savedDensity = localStorage.getItem('smilemail.density');} catch (_) {}
      document.documentElement.dataset.smDensity = ['comfortable','compact'].includes(savedDensity) ? savedDensity : 'default';
      let changingAppearance = false;
      const appearance = fieldset(text('Appearance','Aparência'), [['light',text('Light','Clara')],['dark',text('Dark','Escura')]], 'sm-appearance', value => {
        if (document.documentElement.classList.contains('dark-mode') !== (value === 'dark')) {
          changingAppearance = true;
          try {document.querySelector('#taskmenu a.theme')?.click();} finally {changingAppearance = false;}
        }
      });
      const sync = () => {
        density.querySelectorAll('input').forEach(input => {input.checked = input.value === document.documentElement.dataset.smDensity;});
        appearance.querySelectorAll('input').forEach(input => {input.checked = (input.value === 'dark') === document.documentElement.classList.contains('dark-mode'); input.disabled = !document.querySelector('#taskmenu a.theme');});
      };
      new MutationObserver(sync).observe(document.documentElement, {attributes:true,attributeFilter:['class','data-sm-density']});
      settingsButton.setAttribute('aria-controls', panel.id); settingsButton.setAttribute('aria-expanded', 'false');
      settingsButton.addEventListener('click', () => {panel.hidden = !panel.hidden; settingsButton.setAttribute('aria-expanded', String(!panel.hidden)); sync(); if (!panel.hidden) closeButton.focus();});
      document.addEventListener('click', event => {if (!changingAppearance && !panel.hidden && !panel.contains(event.target) && !settingsButton.contains(event.target)) close();});
      document.addEventListener('keydown', event => {if (event.key === 'Escape' && !panel.hidden) {event.preventDefault(); close(true);}});
      matchMedia('(max-width:768px)').addEventListener('change', event => {if (event.matches) close();});
      document.body.append(panel); sync();
    }
    const loginTitle = document.querySelector('.sm-login-title');
    if (loginTitle && !document.querySelector('.sm-login-description')) {
      const description = document.createElement('p');
      description.className = 'sm-login-description';
      description.textContent = document.documentElement.lang.startsWith('pt') ? 'Acesse seu e-mail profissional' : 'Sign in to your email';
      loginTitle.after(description);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once: true});
  else init();
})();
