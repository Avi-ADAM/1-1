<script>
  import { liUN } from '$lib/stores/liUN.js';
  import { fbl } from '$lib/stores/fbl.js';

  import { lang, doesLang, langUs } from '$lib/stores/lang.js';
  import { page } from '$app/state';
  //const emaili = page.url.searchParams.get('code')
  import { goto } from '$app/navigation';
  import { userName } from '$lib/stores/store.js';
  import Agreement from '$lib/components/agreement/Agreement.svelte';
  import One from '$lib/components/main/bein.svelte';
  import { show } from '$lib/components/registration/store-show.js';
  import { contriesi } from '$lib/components/registration/contries.js';
  import { fpval } from '$lib/components/registration/fpval.js';
  import { regHelper } from '$lib/stores/regHelper.js';
  import { onMount } from 'svelte';
  import { loadCounts } from '$lib/func/loveMap.js';
  import { email } from '$lib/components/registration/email.js';
  import { linkos } from '$lib/stores/linkos.js';


  const inAYear = () => new Date(Date.now() + 365 * 864e5).toUTCString();

  /** @type {import('$lib/func/loveMap.js').LoveCounts | null} who signed, by country and in all */
  let counts = $state.raw(null);
  let idx = $derived(counts?.total || 1);
  let error;

  let user = 0;

  let kvar = $state();
  onMount(async () => {
    loadCounts().then((c) => (counts = c));
    const x = page.url.searchParams.get('ref');
    const nameParam = page.url.searchParams.get('name');
    const emailParam = page.url.searchParams.get('email');
    const countryParam =
      page.url.searchParams.get('country') ||
      page.url.searchParams.get('location');
    const langParam = page.url.searchParams.get('lang');
    console.log(langParam, nameParam);

    // Invited through someone's personal link (bein.svelte): remember who,
    // so the signature can be credited to them (see docs/growth-plan.md).
    const invitedBy = page.url.searchParams.get('by');
    if (invitedBy && /^[\w-]{1,64}$/.test(invitedBy)) {
      try {
        if (!localStorage.getItem('invitedBy')) {
          localStorage.setItem('invitedBy', invitedBy);
        }
      } catch {}
    }

    if (langParam) {
      lang.set(langParam);
      doesLang.set(true);
      langUs.set(langParam);
    }

    if (nameParam) {
      userName.set(nameParam);
      liUN.set(nameParam);
    }
    if (emailParam) {
      email.set(emailParam);
    }
    if (countryParam) {
      // Assuming country might be a comma separated list of IDs or names
      // Or a JSON string array
      let countries = [];
      try {
        if (countryParam.trim().startsWith('[')) {
          countries = JSON.parse(countryParam);
        } else {
          countries = countryParam.split(',');
        }
      } catch (e) {
        countries = countryParam.split(',');
      }
      contriesi.set(countries);
    }

    if (x != null) {
      userName.set(page.url.searchParams.get('un'));
      kvar = decodeURIComponent(page.url.searchParams.get('em'));
      email.set(decodeURIComponent(page.url.searchParams.get('em')));
      //cuontry freeppid
      document.cookie =
        `email=${decodeURIComponent(page.url.searchParams.get('em'))}; path=/; expires=` +
        inAYear();
      document.cookie =
        `un=${page.url.searchParams.get('un')}; path=/; expires=` +
        inAYear();
      liUN.set(decodeURIComponent(page.url.searchParams.get('un')));
      const array = page.url.searchParams.get('con').split(',');

      contriesi.set(array);
      regHelper.set(1);
      fpval.set(page.url.searchParams.get('id'));
      // Kept as signing here keeps it, so the personal link still has its id next time.
      if (page.url.searchParams.get('id')) {
        try {
          localStorage.setItem('linkos', page.url.search.slice(1));
        } catch {}
      }
      console.log(x, kvar, user, $contriesi);
    }
    if (document.cookie) {
      const unt = document.cookie
        .split('; ')
        .find((row) => row.startsWith('un='));
      if (unt != null && !nameParam) {
        const un = document.cookie
          .split('; ')
          .find((row) => row.startsWith('un='))
          .split('=')[1];
        userName.set(decodeURIComponent(un));
      }
      const regt = document.cookie
        .split('; ')
        .find((row) => row.startsWith('id='));
      if (regt != null) {
        const reg = document.cookie
          .split('; ')
          .find((row) => row.startsWith('id='))
          .split('=')[1];

        user = reg;
      }
      const cookieValuet = document.cookie
        .split('; ')
        .find((row) => row.startsWith('email='));
      if (cookieValuet != null && !emailParam) {
        const cookieValue = document.cookie
          .split('; ')
          .find((row) => row.startsWith('email='))
          .split('=')[1];
        kvar = cookieValue;
        email.set(cookieValue);
      }
      const cookieValueti = document.cookie
        .split('; ')
        .find((row) => row.startsWith('await='));
      if (cookieValueti != null) {
        const cookieValue = document.cookie
          .split('; ')
          .find((row) => row.startsWith('await='))
          .split('=')[1];
        kvar = true;
        show.set(6);
      }
    }

    //console.log(emaili)
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('service-worker.js', {
          scope: '/'
        })
        .then(function (reg) {
          // registration worked
          console.log('Registration succeeded. Scope is ' + reg.scope);
        })
        .catch(function (error) {
          // registration failed
          console.log('Registration failed with ' + error);
        });
    }
  });

  let regHelperL = $state(-1);

  regHelper.subscribe((value) => {
    regHelperL = value;
  });

  /*function toggle() {

regHelperL = 0;
    show.set(0);
    regHelper.set(0)

}*/
  function beforeUnload(event) {
    // Cancel the event as stated by the standard.

    // Chrome requires returnValue to be set.
    // let fgf = false
    if ($fbl == true) {
      event.returnValue = null;
      let data = {
        name: `${$userName}  who speak ${$lang}`,
        action: `${regHelperL == 1 ? 'sing' : 'not sign'} and mail = ${$email}`,
        data: $linkos
      }; //username email projectname projectsrc lang openmissionName
      fetch('/api/ste', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      })
        .then((response) => response)
        .then((data) => {
          console.log('Success:', data);
        })
        .catch((error) => {
          console.error('Error:', error);
        });
    }
    // more compatibility
    return null;
  }
</script>

<!-- The NagishLi toolbar was loaded here from https://1lev1.com/nagishli.js.
     The main site removed that file in August 2026 (it never ran: the library
     needs a <nagishli> element no page had, and jQuery 1.8 from a CDN), so every
     visit to this page asked www for a script that answers 404. -->

<div class="main" class:signed={kvar || regHelperL == 1}>
  {#if kvar}
    <One {idx} />
  {:else if regHelperL == 1}
    <One {idx} />
  {:else if regHelperL == 0}
    <Agreement {counts} />
  {/if}
</div>

<style>
  :root {
    --primary-light: #a6f9d6;
    --primary: #5be2a9;
    --primary-dark: #53ce9a;
    --secondary: #1e2145;
    --white: #fff;
    --grey: #e6e6ff;
    --grey-dark: #6d7098;
    --red: #ff6b6b;
  }

  *,
  *:after,
  *:before {
    box-sizing: border-box;
  }

  .main {
    display: flex;
    flex-direction: column;
    min-height: 100vh;
  }
  /* The hearts map (1.1 MB) is the backdrop of the page after signing only. */
  @media (min-width: 1100px) {
    .signed {
      background: #000
        url(https://res.cloudinary.com/love1/image/upload/v1639597594/Prismatic-Hearts-World-Map-4_ge7z9u.svg)
        center / cover no-repeat;
    }
  }
</style>
