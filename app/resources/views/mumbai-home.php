<?php
$home = json_decode(file_get_contents(__DIR__.'/../seo/mumbai-home.json'), true, 512, JSON_THROW_ON_ERROR);
$slugs = array_column($services, 'slug');
$moves = array_filter($home['moves'], static fn ($move) => in_array($move['slug'], $slugs, true));
$rates = $seo['localRates'];
?>
<section class="promises">
    <div class="container promises__grid">
        <?php foreach ($home['promises'] as $promise): ?>
            <div class="promise"><div>
                <strong><?= $escape($promise['title']) ?></strong>
                <span><?= $escape($promise['text']) ?></span>
            </div></div>
        <?php endforeach ?>
    </div>
</section>
<?php if ($moves || $rates): ?>
    <section class="section container move-guide">
        <span class="eyebrow">Mumbai moving guide</span>
        <h2>What are you moving?</h2>
        <div class="grid grid--3">
            <?php foreach ($moves as $move): ?>
                <article>
                    <h3><?= $escape($move['title']) ?></h3>
                    <p><?= $escape($move['text']) ?></p>
                    <a href="/services/<?= rawurlencode($move['slug']) ?>"><?= $escape($move['link']) ?></a>
                </article>
            <?php endforeach ?>
        </div>
        <a href="/mumbai-moving-checklist.pdf" download>Download the Mumbai moving checklist (PDF)</a>
        <?php if ($rates): ?>
            <div class="move-guide__rates">
                <h3>Local home shifting charges in Mumbai</h3>
                <p>Indicative prices for standard packing up to <?= (int) $rates['distance'] ?> km. We confirm your price after a survey.</p>
                <ul>
                    <?php foreach ($rates['sizes'] as $size => $rate): ?>
                        <li><a href="/get-quote?source=home-rates&amp;size=<?= rawurlencode($size) ?>">
                            <strong><?= $escape($rate['label']) ?></strong>
                            <?= implode(' – ', array_map($money, $rate['range'])) ?>
                            <span>Get a quote</span>
                        </a></li>
                    <?php endforeach ?>
                </ul>
                <a href="/moving-charges-mumbai">Compare Mumbai shifting charges and inclusions</a>
            </div>
        <?php endif ?>
    </section>
<?php endif ?>
<section class="section section--tint">
    <div class="container container--narrow">
        <span class="eyebrow">How we pack</span>
        <h2><?= $escape($home['packingTitle']) ?></h2>
        <p><?= $escape($home['packingIntro']) ?></p>
        <ul class="ticks ticks--stack">
            <?php foreach ($home['packing'] as $part): ?>
                <li><span><strong><?= $escape($part['title']) ?></strong> — <?= $escape($part['text']) ?></span></li>
            <?php endforeach ?>
        </ul>
    </div>
</section>
<section class="section container">
    <h2>Home and office shifting services in Mumbai</h2>
    <p>Choose a service to see what’s included and request a quote for your move.</p>
    <div class="grid grid--3">
        <?php foreach ($services as $item): ?>
            <a href="/services/<?= rawurlencode($item['slug']) ?>" class="service-card">
                <h3><?= $escape($item['name']) ?></h3>
                <p><?= $escape($item['summary']) ?></p>
                <span><?= $item['starting_price'] ? 'From '.$money($item['starting_price']) : 'Custom quote' ?></span>
            </a>
        <?php endforeach ?>
    </div>
</section>
<section class="section container">
    <h2>Four simple steps to your new place</h2>
    <ol class="steps">
        <?php foreach ($home['steps'] as $i => $step): ?>
            <li class="step">
                <span class="step__num"><?= $i + 1 ?></span>
                <h3><?= $escape($step['title']) ?></h3>
                <p><?= $escape($step['text']) ?></p>
            </li>
        <?php endforeach ?>
    </ol>
</section>
<section class="section section--dark">
    <div class="container">
        <h2>Why Mumbai families choose <?= $escape($company['short_name']) ?></h2>
        <div class="grid grid--4">
            <?php foreach ($home['reasons'] as $reason): ?>
                <div class="reason">
                    <h3><?= $escape($reason['title']) ?></h3>
                    <p><?= $escape($reason['text']) ?></p>
                </div>
            <?php endforeach ?>
        </div>
    </div>
</section>
