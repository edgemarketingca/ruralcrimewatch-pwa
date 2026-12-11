<script setup lang="ts">
// "Ask Jamie": introduces the Level Up with Jamie youth chat and opens it.
// The Jamie site can't be embedded (it only allows itself to be framed, and
// sits behind the host's bot check), so the button opens it in a new tab or,
// from the installed app, a browser window over the app.
const JAMIE_URL = 'https://www.levelupwithjamie.ca/'

// Jamie artwork from the website's uploads, served through the app's cache.
const image = useImageOptimizer()
const jamieImage = cmsImageUrl('https://www.ruralcrimewatch.ab.ca/application/files/1917/5614/6202/Meet_Jamie.png')

useSeoMeta({
  title: 'Ask Jamie | Alberta Rural Crime Watch',
  ogTitle: 'Ask Jamie | Alberta Rural Crime Watch',
  description: 'Jamie is a friendly, anonymous AI chat buddy that helps Alberta youth aged 11 to 17 with online safety, bullying, drugs, mental health and more.',
  ogDescription: 'Jamie is a friendly, anonymous AI chat buddy that helps Alberta youth aged 11 to 17 with online safety, bullying, drugs, mental health and more.',
})

const topics = [
  { title: 'Online safety', icon: 'ph:shield-check-duotone' },
  { title: 'Bullying', icon: 'ph:hand-palm-duotone' },
  { title: 'Mental health', icon: 'ph:heart-duotone' },
  { title: 'Drugs and substances', icon: 'ph:pill-duotone' },
  { title: 'Exploitation', icon: 'ph:warning-octagon-duotone' },
  { title: 'Criminal mischief', icon: 'ph:spray-bottle-duotone' },
]

const features = [
  { title: 'Anonymous', text: 'No account and no names. Nobody finds out what you asked.', icon: 'ph:mask-happy-duotone' },
  { title: 'Talks like a friend', text: 'Jamie is about your age and answers in a patient, easy-going way.', icon: 'ph:chats-circle-duotone' },
  { title: 'Checked by experts', text: 'Safety professionals review and update what Jamie knows.', icon: 'ph:seal-check-duotone' },
  { title: 'Quick Exit', text: 'One tap leaves the chat fast if you need to.', icon: 'ph:sign-out-duotone' },
]
</script>

<template>
  <main class="content-page jamie-page text-black dark:text-white">
    <div class="sticky top-4 z-40 flex justify-between items-center bg-primary p-2 rounded-lg mb-6">
      <NuxtLink title="Home" class="p-2" to="/">
        <Icon class="w-5 h-5 text-black" name="ph:arrow-left" />
      </NuxtLink>
      <span class="font-bold text-xl text-black">Ask Jamie</span>
      <div />
    </div>

    <div class="jamie-page__inner">
      <!-- Intro and the way in -->
      <section class="jamie-hero">
        <img class="jamie-hero__img" :src="image.src(jamieImage, 640)" :srcset="image.srcset(jamieImage, [256, 384, 640, 828])" sizes="(min-width: 768px) 22rem, 10rem" alt="Jamie, the cartoon chat buddy" width="1080" height="1080">
        <div class="jamie-hero__text">
          <p class="jamie-hero__eyebrow">
            For youth aged 11 to 17
          </p>
          <h1>Meet Jamie</h1>
          <p class="jamie-hero__lead">
            Jamie is a friendly AI chat buddy from Alberta Rural Crime Watch. Ask about staying safe online,
            bullying, drugs, mental health and more, any time, without giving your name.
          </p>
          <a :href="JAMIE_URL" target="_blank" rel="noopener" class="jamie-cta">
            <Icon class="w-6 h-6" name="ph:chat-circle-dots-fill" />
            Start chatting with Jamie
            <Icon class="jamie-cta__arrow w-5 h-5" name="ph:arrow-up-right-bold" />
            <span class="sr-only">(opens levelupwithjamie.ca in a new tab)</span>
          </a>
          <p class="jamie-hero__note">
            Opens levelupwithjamie.ca
          </p>
        </div>
      </section>

      <!-- Safety note: Jamie is not a crisis service -->
      <aside class="jamie-safety" aria-labelledby="jamie-safety-title">
        <Icon class="jamie-safety__icon" name="ph:lifebuoy-duotone" />
        <div>
          <h2 id="jamie-safety-title">
            Need help right now?
          </h2>
          <p>Jamie is an AI, not a person or a crisis line. If you or someone else is in danger, get help now.</p>
          <ul class="jamie-safety__calls">
            <li>
              <a href="tel:911" class="is-emergency"><Icon class="w-5 h-5" name="ph:siren-fill" /> Emergency: call 911</a>
            </li>
            <li>
              <a href="tel:988"><Icon class="w-5 h-5" name="ph:phone-fill" /> Call or text 9&#8209;8&#8209;8</a>
            </li>
            <li>
              <a href="tel:+18006686868"><Icon class="w-5 h-5 shrink-0" name="ph:phone-fill" />
                <!-- Two lines on phones, so the icon sits next to the text -->
                <span class="jamie-call__label"><span>Kids Help Phone</span> <span>1&#8209;800&#8209;668&#8209;6868</span></span>
              </a>
            </li>
          </ul>
        </div>
      </aside>

      <section class="jamie-section">
        <h2>What Jamie can help with</h2>
        <ul class="jamie-topics">
          <li v-for="topic in topics" :key="topic.title">
            <Icon class="w-6 h-6 shrink-0" :name="topic.icon" />
            {{ topic.title }}
          </li>
        </ul>
      </section>

      <section class="jamie-section">
        <h2>Why talk to Jamie</h2>
        <ul class="jamie-features">
          <li v-for="feature in features" :key="feature.title">
            <Icon class="jamie-features__icon" :name="feature.icon" />
            <h3>{{ feature.title }}</h3>
            <p>{{ feature.text }}</p>
          </li>
        </ul>
      </section>

      <section class="jamie-section">
        <h2>For parents and educators</h2>
        <div class="jamie-links">
          <NuxtLink to="/news/articles/announcing-jamie-ai-powered-webchat">
            <Icon class="w-6 h-6 shrink-0" name="ph:newspaper-duotone" />
            <span>About the Jamie initiative</span>
            <Icon class="w-5 h-5 ms-auto shrink-0" name="ph:arrow-right-bold" />
          </NuxtLink>
          <NuxtLink to="/crime/youth-hub">
            <Icon class="w-6 h-6 shrink-0" name="ph:student-duotone" />
            <span>Youth Hub resources</span>
            <Icon class="w-5 h-5 ms-auto shrink-0" name="ph:arrow-right-bold" />
          </NuxtLink>
        </div>
      </section>
    </div>
  </main>
</template>

<style lang="scss">
$heading-font: 'Barlow Condensed', 'BarlowCondensed', ui-sans-serif, system-ui, sans-serif;

.jamie-page {
  font-family: 'Inter Variable', 'Inter', ui-sans-serif, system-ui, sans-serif;
}
// Beats the global ".content-page a" underline/bold from the article page
.content-page.jamie-page {
  a {
    text-decoration: none;
  }
  h1, h2, h3 {
    font-family: $heading-font;
    font-weight: 600;
    line-height: 1;
  }
}

.jamie-page__inner {
  display: flex;
  flex-direction: column;
  gap: 2.5rem;
  max-width: 1140px;
  padding-bottom: 2rem;
}

// Hero: Jamie's purple, with the yellow app button
.jamie-hero {
  display: grid;
  gap: 1.5rem;
  align-items: center;
  overflow: hidden;
  padding: 1.5rem;
  border-radius: 1rem;
  background: linear-gradient(135deg, #312e81 0%, #6d28d9 55%, #a855f7 100%);
  color: #fff;

  @media (min-width: 768px) {
    grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
    gap: 2.5rem;
    padding: 2.5rem;
  }
}
.jamie-hero__img {
  width: 100%;
  max-width: 22rem;
  aspect-ratio: 1;
  justify-self: center;
  object-fit: cover;
  border-radius: 1rem;
  box-shadow: 0 10px 30px rgb(0 0 0 / 0.3);
}
.jamie-hero__eyebrow {
  margin-bottom: 0.5rem;
  font-size: 0.8125rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #fde68a;
}
.jamie-page .jamie-hero h1 {
  margin-bottom: 1rem;
  font-size: clamp(2.75rem, 2rem + 3vw, 4.5rem);
}
.jamie-hero__lead {
  margin-bottom: 1.75rem;
  font-size: 1.0625rem;
  line-height: 1.6;
  color: rgb(255 255 255 / 0.92);
}
.jamie-page .jamie-cta {
  display: inline-flex;
  align-items: center;
  gap: 0.625rem;
  padding: 0.95rem 1.5rem;
  border-radius: 9999px;
  background: #facc15;
  color: #000;
  font-size: 1.0625rem;
  font-weight: 700;
  box-shadow: 0 6px 18px rgb(0 0 0 / 0.25);
  transition: background-color 0.15s, transform 0.15s, box-shadow 0.15s;

  &:hover {
    background: #fff;
    transform: translateY(-2px);
    box-shadow: 0 10px 24px rgb(0 0 0 / 0.3);
  }
  &:active {
    transform: scale(0.98);
  }
  &:focus-visible {
    outline: 3px solid #fff;
    outline-offset: 3px;
  }
}
// Phones: smaller picture and a full-width button, so the button is on screen
@media (max-width: 767px) {
  .jamie-hero__img {
    max-width: 10rem;
  }
  .jamie-hero__text {
    text-align: center;
  }
  .content-page.jamie-page .jamie-cta {
    display: flex;
    justify-content: center;
    width: 100%;
    padding: 0.9rem 1rem;
    font-size: 1rem;
    white-space: nowrap;
  }
  .jamie-cta__arrow {
    display: none;
  }
}
.jamie-hero__note {
  margin-top: 0.75rem;
  font-size: 0.8125rem;
  color: rgb(255 255 255 / 0.7);
}

// "Need help right now?"
.jamie-safety {
  display: flex;
  gap: 1rem;
  padding: 1.25rem 1.5rem;
  border: 1px solid #facc15;
  border-radius: 1rem;
  background: #fef9c3;

  // the text column may shrink below its content, so it wraps instead of
  // spilling out of the box
  > div {
    flex: 1;
    min-width: 0;
  }
  h2 {
    margin-bottom: 0.5rem;
    font-size: 1.75rem;
  }
  p {
    margin-bottom: 1rem;
    padding: 0;
    line-height: 1.5;
  }
}
.jamie-safety__icon {
  flex-shrink: 0;
  width: 2.5rem;
  height: 2.5rem;
  color: #a16207;
}
.jamie-safety__calls {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;

  a {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.55rem 1rem;
    border: 1px solid #a3a3a3;
    border-radius: 9999px;
    background: #fff;
    color: #000;
    font-weight: 700;
    white-space: nowrap;
    transition: background-color 0.15s, border-color 0.15s;

    &:hover {
      border-color: #000;
      background: #facc15;
    }
    &.is-emergency {
      border-color: #000;
      background: #000;
      color: #fff;
      &:hover {
        background: #b91c1c;
        border-color: #b91c1c;
      }
    }
  }
}

// Narrow screens: icon above the heading, call buttons stacked full width
@media (max-width: 640px) {
  .jamie-safety {
    flex-direction: column;
    gap: 0.5rem;
    padding: 1.25rem;
  }
  .jamie-safety__calls {
    flex-direction: column;

    a {
      display: flex;
      justify-content: center;
      white-space: normal;
      text-align: center;
    }
  }
  .jamie-call__label {
    display: flex;
    flex-direction: column;
    align-items: center;
    line-height: 1.3;
  }
}
.jamie-section h2 {
  margin-bottom: 1.25rem;
  font-size: 2rem;
}

.jamie-topics {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(13rem, 1fr));
  gap: 0.75rem;
  margin: 0;
  padding: 0;
  list-style: none;

  li {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 1rem 1.25rem;
    border: 1px solid #d4d4d4;
    border-radius: 0.75rem;
    background: #fff;
    font-weight: 600;

    .iconify, svg {
      color: #7c3aed;
    }
  }
}

.jamie-features {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr));
  gap: 1rem;
  margin: 0;
  padding: 0;
  list-style: none;

  li {
    padding: 1.25rem;
    border: 1px solid #d4d4d4;
    border-radius: 0.75rem;
    background: #fff;
  }
  h3 {
    margin: 0.75rem 0 0.375rem;
    font-size: 1.5rem;
  }
  p {
    line-height: 1.5;
    opacity: 0.85;
  }
}
.jamie-features__icon {
  width: 2.25rem;
  height: 2.25rem;
  color: #7c3aed;
}

.jamie-links {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(17rem, 1fr));
  gap: 0.75rem;

  a {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 1rem 1.25rem;
    border: 1px solid #d4d4d4;
    border-radius: 0.75rem;
    background: #fff;
    font-weight: 600;
    transition: border-color 0.15s, box-shadow 0.15s, transform 0.15s;

    &:hover {
      border-color: #facc15;
      box-shadow: 0 4px 12px rgb(0 0 0 / 0.08);
      transform: translateY(-2px);
    }
    &:hover span {
      text-decoration: underline;
    }
    &:focus-visible {
      outline: 2px solid #facc15;
      outline-offset: 2px;
    }
  }
}

.dark {
  .jamie-safety {
    border-color: #facc15;
    background: rgb(66 56 14);
  }
  .jamie-safety__icon {
    color: #facc15;
  }
  .jamie-topics li,
  .jamie-features li,
  .jamie-links a {
    border-color: rgb(64 64 64);
    background: rgb(38 38 38);
  }
  .jamie-links a:hover {
    border-color: #facc15;
  }
  .jamie-topics li .iconify,
  .jamie-topics li svg,
  .jamie-features__icon {
    color: #c4b5fd;
  }
}
</style>
