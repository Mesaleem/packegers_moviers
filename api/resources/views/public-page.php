<header class="header">
    <div class="topbar">
        <div class="container topbar__inner">
            <span><?= $escape($company['hours']) ?></span>
            <?php if ($company['email']): ?>
                <a class="hide-sm" href="mailto:<?= $escape($company['email']) ?>"><?= $escape($company['email']) ?></a>
            <?php endif ?>
        </div>
    </div>
    <div class="container header__inner public-preview">
        <a class="brand" href="/">
            <?php if ($company['logo_url']): ?>
                <img src="<?= $escape($company['logo_url']) ?>" class="brand__logo" alt="">
            <?php else: ?>
                <span class="brand__mark"></span>
            <?php endif ?>
            <span class="brand__text"><strong><?= $escape($company['short_name']) ?></strong><small>Packers &amp; Movers</small></span>
        </a>
        <nav class="nav" aria-label="Main">
            <a class="nav__link" href="/">Home</a>
            <a class="nav__link" href="/services">Services</a>
            <a class="nav__link" href="/moving-charges-mumbai">Prices</a>
            <?php if (isset($seo['groups']->locations)): ?><a class="nav__link" href="/locations">Areas</a><?php endif ?>
            <a class="nav__link" href="/about">About</a>
            <a class="nav__link" href="/contact">Contact</a>
        </nav>
        <div class="header__actions"><a class="btn btn--primary" href="/get-quote">Get quote</a></div>
    </div>
</header>
<main>
    <?php $money = static fn ($amount) => '₹'.preg_replace('/(\d)(?=(\d\d)*\d\d\d$)/', '$1,', (string) $amount); ?>
    <?php if ($path === '/'): ?>
        <section class="hero">
            <div class="container hero__inner">
                <div class="hero__copy">
                    <span class="pill">Mumbai · Thane · Navi Mumbai</span>
                    <h1><?= $escape($heading) ?></h1>
                    <p class="hero__lead">Get a written quote for home shifting, office relocation or bike transport across Mumbai, Thane and Navi Mumbai.</p>
                    <ul class="hero__ticks">
                        <li>Same-day local moves</li>
                        <li>Society &amp; lift coordination</li>
                        <li>Pay balance after delivery</li>
                    </ul>
                    <div class="hero__ctas">
                        <?php if ($company['phone']): ?>
                            <a class="btn btn--light btn--lg" href="tel:<?= $escape(preg_replace('/[^\d+]/', '', $company['phone'])) ?>">Call <?= $escape($company['short_name']) ?> on <?= $escape($company['phone']) ?></a>
                        <?php else: ?>
                            <a class="btn btn--light btn--lg" href="/get-quote">Request a moving quote</a>
                        <?php endif ?>
                        <?php if ($company['whatsapp']): ?>
                            <a class="btn btn--wa btn--lg" href="https://wa.me/<?= preg_replace('/\D/', '', $company['whatsapp']) ?>">WhatsApp us</a>
                        <?php endif ?>
                    </div>
                </div>
                <div class="hero__form quote-card">
                    <h2 class="quote-card__title">Get a free moving quote</h2>
                    <a class="btn btn--primary" href="/get-quote">Request a quote</a>
                </div>
            </div>
        </section>
        <?php require __DIR__.'/mumbai-home.php'; ?>
    <?php else: ?>
        <section class="page-hero">
            <div class="container">
                <nav class="crumbs" aria-label="Breadcrumb">
                    <a href="/">Home</a><span>/</span>
                    <?php if ($service): ?><a href="/services">Services</a><span>/</span><?php endif ?>
                    <?php if ($entry): ?><a href="/<?= $escape($entry['kind']) ?>"><?= $escape($seo['groups']->{$entry['kind']}[0]) ?></a><span>/</span><?php endif ?>
                    <span><?= $escape($service['name'] ?? $entry['origin'] ?? $heading) ?></span>
                </nav>
                <?php if ($service || $entry): ?><span class="eyebrow"><?= $entry ? $escape($seo['groups']->{$entry['kind']}[0]) : 'Service' ?></span><?php endif ?>
                <h1><?= $escape($heading) ?></h1>
                <p><?= $escape($summary) ?></p>
                <?php if ($service && $company['phone']): ?>
                    <p class="service-call">Call <a href="tel:<?= $escape(preg_replace('/[^\d+]/', '', $company['phone'])) ?>"><strong><?= $escape($company['short_name']) ?> on <span><?= $escape($company['phone']) ?></span></strong></a></p>
                <?php endif ?>
            </div>
        </section>
    <?php endif ?>
    <section class="container section prose">
        <?php if ($plan = $seo['plans']->{$path} ?? null): ?>
            <h2><?= $escape($plan['title']) ?></h2>
            <?php if ($path === '/services/home-shifting' && ($rates = $seo['localRates'])): ?>
                <p>These ranges cover standard packing for local moves up to <?= (int) $rates['distance'] ?> km. Your written quote follows a survey.</p>
                <ul class="service-rates">
                    <?php foreach ($rates['sizes'] as $rate): ?>
                        <li><span><?= $escape($rate['label']) ?> shifting</span><strong><?= implode(' – ', array_map($money, $rate['range'])) ?></strong></li>
                    <?php endforeach ?>
                </ul>
            <?php endif ?>
            <p><?= $escape($plan['text']) ?></p>
            <?php if (isset($plan['example'])): ?>
                <h3><?= $escape($plan['example']['heading']) ?></h3>
                <p><?= $escape($plan['example']['description']) ?></p>
            <?php endif ?>
            <?php if ((array) $plan['links']): ?>
                <ul class="move-plan-links">
                    <?php foreach ($plan['links'] as $href => $label): ?>
                        <li><a href="<?= $escape($href) ?>"><?= $escape($label) ?></a></li>
                    <?php endforeach ?>
                </ul>
            <?php endif ?>
        <?php endif ?>
        <?php if ($path === '/moving-charges-mumbai'): ?>
            <?php require __DIR__.'/moving-charges.php'; ?>
        <?php elseif ($entry): ?>
            <?php foreach (preg_split('/\r?\n\s*\r?\n/', trim($content)) as $paragraph): ?>
                <?php if (str_starts_with($paragraph, '## ')): ?>
                    <?php [$subtitle, $paragraph] = array_pad(preg_split('/\r?\n/', $paragraph, 2), 2, ''); ?>
                    <h2><?= $escape(substr($subtitle, 3)) ?></h2>
                <?php endif ?>
                <?php if ($paragraph !== ''): ?>
                    <p class="seo-copy"><?= $escape($paragraph) ?></p>
                <?php endif ?>
            <?php endforeach ?>
        <?php elseif ($group): ?>
            <ul>
                <?php foreach ($seo['items'] as $href => $row): ?>
                    <?php if ($path === '/'.$row['kind']): ?>
                        <li><a href="<?= $escape($href) ?>"><?= $escape($row['heading']) ?></a> <?= $escape($row['summary']) ?></li>
                    <?php endif ?>
                <?php endforeach ?>
            </ul>
        <?php elseif ($service): ?>
            <h2>What's included</h2>
            <p><?= $escape($service['description']) ?></p>
            <ul>
                <?php foreach ($service['highlights'] ?? [] as $highlight): ?>
                    <li><?= $escape($highlight) ?></li>
                <?php endforeach ?>
            </ul>
            <?php $questions = json_decode(file_get_contents(__DIR__.'/../seo/service-questions.json'), true, 512, JSON_THROW_ON_ERROR); ?>
            <?php if (isset($questions[$service['slug']])): ?>
                <h2>Common questions</h2>
                <?php foreach ($questions[$service['slug']] as $question): ?>
                    <details>
                        <summary><?= $escape($question['q']) ?></summary>
                        <p><?= $escape($question['a']) ?></p>
                    </details>
                <?php endforeach ?>
            <?php endif ?>
        <?php elseif ($path === '/about'): ?>
            <p><?= $escape($company['name']) ?> helps families and businesses move across Mumbai and between cities. We plan for narrow lanes, society rules and lift availability.</p>
        <?php elseif ($path === '/privacy'): ?>
            <p>We use your name, phone number, moving details and preferred callback time to respond to your enquiry and prepare your quote.</p>
        <?php elseif ($path === '/get-quote' || $path === '/contact'): ?>
            <noscript>Enable JavaScript to send the enquiry form.</noscript>
        <?php endif ?>
        <?php if ($path === '/services' || $service): ?>
            <h2>Moving services</h2>
            <ul>
                <?php foreach ($services as $item): ?>
                    <?php if ($item !== $service): ?>
                        <li><a href="/services/<?= rawurlencode($item['slug']) ?>"><?= $escape($item['name']) ?></a></li>
                    <?php endif ?>
                <?php endforeach ?>
            </ul>
        <?php endif ?>
        <?php require __DIR__.'/coverage-links.php'; ?>
        <?php if ($path === '/'): ?>
            <?php if ($testimonials): ?>
                <h2>What our customers say</h2>
                <?php foreach ($testimonials as $review): ?>
                    <figure>
                        <blockquote><?= $escape($review['message']) ?></blockquote>
                        <figcaption><?= $escape(implode(' · ', array_filter([$review['name'], $review['move_type'], $review['location']]))) ?> (<?= (int) $review['rating'] ?>/5)</figcaption>
                    </figure>
                <?php endforeach ?>
            <?php endif ?>
            <h2>Questions people ask before moving</h2>
            <?php foreach ($home['faqs'] as $faq): ?>
                <details>
                    <summary><?= $escape($faq['q']) ?></summary>
                    <p><?= $escape($faq['a']) ?></p>
                </details>
            <?php endforeach ?>
            <h2>Planning a move? Get your free quote today.</h2>
            <p>Tell us where and when. We'll call you back with a clear, written price.</p>
        <?php endif ?>
        <?php if ($path !== '/get-quote'): ?>
            <a class="btn btn--primary" href="/get-quote">Get a free moving quote</a>
        <?php endif ?>
        <?php if ($path === '/contact'): ?>
            <h2>Service areas</h2>
            <p>Mumbai, Thane and Navi Mumbai</p>
            <?php if ($company['whatsapp']): ?>
                <a href="https://wa.me/<?= preg_replace('/\D/', '', $company['whatsapp']) ?>">WhatsApp</a>
            <?php endif ?>
        <?php endif ?>
        <?php if ($company['phone']): ?>
            <a href="tel:<?= $escape(preg_replace('/[^\d+]/', '', $company['phone'])) ?>"><?= $escape($company['phone']) ?></a>
        <?php endif ?>
        <?php if ($company['email']): ?>
            <a href="mailto:<?= $escape($company['email']) ?>"><?= $escape($company['email']) ?></a>
        <?php endif ?>
    </section>
</main>
<footer class="container">
    <a href="/moving-charges-mumbai">Mumbai moving charges</a>
    <?php if ($company['address']): ?>
        <p><strong>Office</strong> <?= $escape($company['address']) ?></p>
    <?php endif ?>
    <?php foreach ($seo['groups'] as $kind => $labels): ?>
        <a href="/<?= $escape($kind) ?>"><?= $escape($labels[0]) ?></a>
    <?php endforeach ?>
    <a href="/privacy">Privacy policy</a></footer>
