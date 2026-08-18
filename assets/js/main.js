document.addEventListener('DOMContentLoaded', function () {
  var toggle = document.querySelector('.nav-toggle');
  if (toggle) {
    toggle.addEventListener('click', function (e) {
      e.stopPropagation();
      var isOpen = document.body.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', String(isOpen));
    });

    document.addEventListener('click', function (e) {
      if (document.body.classList.contains('nav-open') && !e.target.closest('.nav')) {
        document.body.classList.remove('nav-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.body.classList.contains('nav-open')) {
        document.body.classList.remove('nav-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  var copyrightYear = document.querySelector('#copyright-year');
  if (copyrightYear) {
    copyrightYear.textContent = String(new Date().getFullYear());
  }

  var navAuthLink = document.querySelector('#nav-auth-link');
  if (navAuthLink && window.Auth) {
    Auth.getCurrentSession().then(function (session) {
      if (!session) {
        return;
      }
      navAuthLink.textContent = 'Dashboard';
      navAuthLink.href = 'dashboard.html';

      var signOutBtn = document.createElement('button');
      signOutBtn.type = 'button';
      signOutBtn.className = 'btn btn-outline';
      signOutBtn.textContent = 'Sign Out';
      signOutBtn.addEventListener('click', function () {
        Auth.signOut().then(function () {
          window.location.href = 'index.html';
        });
      });
      navAuthLink.parentNode.insertBefore(signOutBtn, navAuthLink.nextSibling);

      var backToDashboard = document.querySelector('#back-to-dashboard-slot');
      if (backToDashboard) {
        var link = document.createElement('a');
        link.href = 'dashboard.html';
        link.style.color = 'var(--color-text-muted)';
        link.style.fontSize = '0.9rem';
        link.style.marginLeft = '16px';
        link.textContent = '← Back to Dashboard';
        backToDashboard.appendChild(link);
      }
    });
  }

  var contactForm = document.querySelector('#contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = contactForm.querySelector('#name').value;
      var email = contactForm.querySelector('#email').value;
      var message = contactForm.querySelector('#message').value;
      var subject = encodeURIComponent('New inquiry from ' + name);
      var body = encodeURIComponent(message + '\n\nReply to: ' + email);
      window.location.href = 'mailto:mtalha.shakeel16@gmail.com?subject=' + subject + '&body=' + body;
    });
  }
});
