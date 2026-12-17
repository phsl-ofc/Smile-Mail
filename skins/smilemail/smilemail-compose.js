(() => {
  'use strict';
  let embedded = false;
  try { embedded = window.parent !== window && window.frameElement?.classList.contains('sm-compose-iframe'); } catch (_) {}
  if (embedded) document.documentElement.classList.add('sm-compose-embedded');
  if (embedded && window.rcmail) rcmail.addEventListener('editor-init', event => {
    event.config.plugins = String(event.config.plugins || '').split(/\s+/).filter(plugin => plugin !== 'autoresize').join(' ');
    event.config.min_height = 160;
    event.config.resize = false;
  });
  const text = (en, pt) => document.documentElement.lang.toLowerCase().startsWith('pt') ? pt : en;
  function signatureImages() {
    let pending = null, timer;
    const identity = () => document.querySelector('[name="_from"]')?.value || rcmail.env.identity;
    const clear = () => { pending = null; clearTimeout(timer); };
    rcmail.addEventListener('beforeinsert-sig', () => {
      const editor = rcmail.editor, id = identity(), signature = rcmail.env.signatures?.[id];
      if (pending) return false;
      if (!editor || typeof editor.is_html !== 'function' || editor.is_html() || !/<img(?:\s|\/?>)/i.test(signature?.html || '')) return;
      if (!rcmail.commands['toggle-editor']) {
        rcmail.display_message(text('Enable the HTML editor to insert this signature with its image.', 'Ative o editor HTML para inserir esta assinatura com a imagem.'), 'warning');
        return false;
      }
      pending = {editor, id};
      timer = setTimeout(clear, (rcmail.env.request_timeout || 180) * 1000 + 10000);
      if (rcmail.command('toggle-editor', {id:editor.id, html:true}) === false) clear();
      return false;
    });
    rcmail.addEventListener('editor-load', event => {
      if (!pending || event.ref !== pending.editor || !event.ref.is_html()) return;
      const requested = pending; clear();
      document.getElementById(event.ref.id)?.parentElement.classList.add('ishtml');
      setTimeout(() => { if (identity() === requested.id && rcmail.editor === requested.editor && requested.editor.is_html()) rcmail.command('insert-sig'); }, 0);
    });
    window.jQuery?.(document).on('ajaxError.smilemailSignature', (_event, _request, settings) => {
      if (pending && /(?:[?&])_action=text2html(?:&|$)/.test(settings.url || '')) {
        if (!pending.editor.is_html()) {
          document.querySelectorAll('[name="_is_html"]').forEach(input => { input.value = '0'; });
          const control = window.jQuery(document.getElementById(pending.editor.id)).data('control');
          if (control?.is('[type=checkbox]')) control.prop('checked', false);
          else control?.val('plain');
          document.getElementById(pending.editor.id)?.parentElement.classList.remove('ishtml');
        }
        clear();
      }
    });
  }
  function init() {
    if (!window.rcmail || document.body.classList.contains('task-login')) return;
    if (rcmail.env.action === 'compose') signatureImages();
    if (embedded) {
      if (rcmail.env.action === 'compose') {
        let tries = 0;
        const ready = () => {
          if (!document.querySelector('.content-frame-navigation') && tries++ < 40) { setTimeout(ready, 50); return; }
          window.parent.smilemailCompose?.attach(window);
        };
        setTimeout(ready, 0);
      }
      return;
    }
    let host;
    try { host = window.parent !== window ? window.parent.smilemailCompose : null; } catch (_) {}
    if (window.parent === window && rcmail.env.action !== 'compose') {
      let panel, frame, title, minimize, maximize, previousFocus, pendingHash = null, changed = false;
      const child = () => { try { return frame?.contentWindow; } catch (_) { return null; } };
      const currentHash = win => { try { return win.rcmail.compose_field_hash(); } catch (_) { return null; } };
      const hasContent = win => {
        const doc = win.document, rc = win.rcmail;
        return [...doc.querySelectorAll('[name="_to"],[name="_cc"],[name="_bcc"],[name="_subject"]')].some(input => input.value.trim())
          || !!rc.editor?.get_content({refresh:false}).replace(/<(?!img\b|table\b)[^>]*>/gi, '').trim()
          || Object.keys(rc.env.attachments || {}).length > 0;
      };
      function remove() {
        const win = child();
        if (win?.rcmail) win.rcmail.compose_skip_unsavedcheck = true;
        panel?.remove(); panel = frame = null; pendingHash = null; changed = false;
        if (previousFocus?.isConnected) previousFocus.focus();
      }
      function restore() {
        panel?.classList.remove('sm-compose-minimized');
        frame?.removeAttribute('inert');
        minimize?.setAttribute('aria-expanded', 'true');
      }
      function close() {
        const win = child(), rc = win?.rcmail;
        restore();
        if (!rc || rc.env.action !== 'compose') { remove(); return; }
        if (rc.busy || Object.keys(rc.uploads || {}).length) {
          rc.display_message(text('Wait for the current operation to finish.', 'Aguarde a operação atual terminar.'), 'warning');
          return;
        }
        const hash = currentHash(win);
        if (hash === null) return;
        if (rc.env.is_sent) {
          rc.confirm_dialog(text('The message was sent, but its copy could not be saved. Close anyway?', 'A mensagem foi enviada, mas a cópia não pôde ser salva. Fechar mesmo assim?'), 'close', remove);
          return;
        }
        if ((!hasContent(win) && !rc.env.draft_id) || (rc.env.draft_id && hash === rc.cmp_hash && !changed)) { remove(); return; }
        if (!rc.env.drafts_mailbox) {
          rc.confirm_dialog(rc.get_label('notsentwarning'), 'discard', () => { rc.remove_compose_data(rc.env.compose_id); remove(); });
          return;
        }
        pendingHash = hash;
        if (changed && hash === rc.cmp_hash) rc.cmp_hash = null;
        rc.command('savedraft');
      }
      function button(kind, label, action) {
        const node = document.createElement('button');
        node.type = 'button'; node.className = 'sm-compose-' + kind; node.title = label; node.setAttribute('aria-label', label);
        node.addEventListener('click', action); return node;
      }
      host = window.smilemailCompose = {
        open(value) {
          if (!matchMedia('(min-width:769px)').matches) return false;
          let url;
          try { url = new URL(value, location.href); } catch (_) { return false; }
          if (url.origin !== location.origin || url.username || url.password || !(url.searchParams.get('_action') === 'compose' || url.pathname.endsWith('/compose.html'))) return false;
          if (panel) {
            restore(); frame.focus();
            rcmail.display_message(text('Finish or save the open message before starting another.', 'Conclua ou salve a mensagem aberta antes de começar outra.'), 'notice');
            return true;
          }
          previousFocus = document.activeElement;
          panel = document.createElement('section'); panel.className = 'sm-compose-window'; panel.setAttribute('role', 'region'); panel.setAttribute('aria-labelledby', 'sm-compose-title');
          const header = document.createElement('div'); header.className = 'sm-compose-titlebar';
          title = document.createElement('button'); title.type = 'button'; title.id = 'sm-compose-title'; title.textContent = text('New message', 'Nova mensagem'); title.addEventListener('click', restore);
          minimize = button('minimize', text('Minimize', 'Minimizar'), () => {
            const reduced = panel.classList.toggle('sm-compose-minimized');
            frame.toggleAttribute('inert', reduced); minimize.setAttribute('aria-expanded', String(!reduced));
          });
          minimize.setAttribute('aria-expanded', 'true');
          maximize = button('maximize', text('Expand', 'Ampliar'), () => {
            restore(); const expanded = panel.classList.toggle('sm-compose-expanded');
            maximize.setAttribute('aria-pressed', String(expanded));
            const label = expanded ? text('Restore size', 'Restaurar tamanho') : text('Expand', 'Ampliar');
            maximize.title = label; maximize.setAttribute('aria-label', label);
          });
          maximize.setAttribute('aria-pressed', 'false');
          header.append(title, minimize, maximize, button('close', text('Save and close', 'Salvar e fechar'), close));
          frame = document.createElement('iframe'); frame.className = 'sm-compose-iframe'; frame.title = text('Compose message', 'Escrever mensagem'); frame.src = url.href;
          panel.append(header, frame); document.body.append(panel);
          return true;
        },
        attach(win) {
          if (win !== child()) return;
          const rc = win.rcmail, doc = win.document;
          let generation = 0, savingGeneration = -1;
          rc.addEventListener('beforesavedraft', () => { savingGeneration = generation; });
          doc.documentElement.classList.toggle('dark-mode', document.documentElement.classList.contains('dark-mode'));
          const nativeSaved = rc.set_draft_id, nativeSent = rc.sent_successfully;
          rc.set_draft_id = function (...args) {
            const result = nativeSaved.apply(this, args);
            if (savingGeneration === generation) changed = false;
            if (pendingHash !== null && args[0] && pendingHash === currentHash(win) && !Object.keys(rc.uploads || {}).length) remove();
            else pendingHash = null;
            return result;
          };
          rc.sent_successfully = function (type, message, folders, saveError) {
            const result = nativeSent.apply(this, arguments);
            if (!saveError) {
              rcmail.display_message(message, type);
              remove(); rcmail.command('checkmail');
            }
            return result;
          };
          rc.addEventListener('beforecancel', () => { close(); return false; });
          const subject = doc.querySelector('[name="_subject"]');
          const syncTitle = () => { title.textContent = subject?.value.trim() || text('New message', 'Nova mensagem'); };
          subject?.addEventListener('input', syncTitle); syncTitle();
          const footer = doc.querySelector('.content-frame-navigation'), toolbar = doc.querySelector('#messagetoolbar,#toolbar-menu');
          const send = doc.querySelector('#compose-content>.formbuttons .send');
          if (send && footer) footer.querySelector('.buttons')?.replaceChildren(send);
          if (toolbar && footer) {
            const tools = doc.createElement('div'); tools.className = 'sm-compose-tools toolbar menu'; tools.setAttribute('role', 'toolbar');
            for (const item of [...toolbar.children]) {
              if (item.tagName === 'LI') tools.append(...item.childNodes);
              else tools.append(item);
            }
            tools.querySelectorAll('a.attach').forEach(link => { link.removeAttribute('data-hidden'); link.classList.remove('hidden-small','hidden-phone'); });
            footer.append(tools); toolbar.remove();
          }
          const attachments = doc.querySelector('#compose-attachments');
          if (attachments) doc.querySelector('#layout-content')?.insertBefore(attachments, footer);
          if (footer) {
            const options = doc.createElement('button'); options.type = 'button'; options.className = 'sm-compose-options-toggle';
            options.textContent = text('Options', 'Opções'); options.setAttribute('aria-expanded', 'false');
            options.addEventListener('click', () => { const opened = doc.body.classList.toggle('sm-compose-show-options'); options.setAttribute('aria-expanded', String(opened)); });
            footer.append(options);
          }
          doc.addEventListener('keydown', event => { if (event.key === 'Escape' && doc.body.classList.contains('sm-compose-show-options')) { doc.body.classList.remove('sm-compose-show-options'); doc.querySelector('.sm-compose-options-toggle')?.setAttribute('aria-expanded', 'false'); } });
          const edited = () => { generation++; changed = true; pendingHash = null; };
          win.addEventListener('input', edited); win.addEventListener('change', edited);
          frame.focus();
        },
      };
      new MutationObserver(() => {
        const win = child();
        try { win?.document.documentElement.classList.toggle('dark-mode', document.documentElement.classList.contains('dark-mode')); } catch (_) {}
      }).observe(document.documentElement, {attributes:true, attributeFilter:['class']});
      window.addEventListener('beforeunload', event => {
        const win = child(), rc = win?.rcmail;
        if (rc?.env.action === 'compose' && !rc.compose_skip_unsavedcheck && (rc.busy || currentHash(win) !== rc.cmp_hash)) { event.preventDefault(); event.returnValue = ''; }
      });
    }
    if (host && rcmail.env.action !== 'compose') {
      const nativeOpen = rcmail.open_compose_step;
      rcmail.open_compose_step = function (props) {
        if (!host.open(this.url('mail/compose', props))) return nativeOpen.apply(this, arguments);
      };
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
