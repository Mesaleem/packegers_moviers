<?php
$guide = json_decode(file_get_contents(__DIR__.'/../seo/mumbai-charges.json'), true, 512, JSON_THROW_ON_ERROR);
$rates = $seo['localRates'];
$money = static fn ($amount) => '₹'.preg_replace('/(\d)(?=(\d\d)*\d\d\d$)/', '$1,', (string) $amount);
?>
<?php if ($rates): ?>
    <h2>Local home shifting charges</h2>
    <p>Indicative prices for standard packing and local moves up to <?= (int) $rates['distance'] ?> km within Mumbai, Thane and Navi Mumbai. We confirm the final price after a survey.</p>
    <div class="rate-grid">
        <?php foreach ($rates['sizes'] as $size => $rate): ?>
            <article>
                <h3><?= $escape($rate['label']) ?> shifting</h3>
                <strong><?= implode(' – ', array_map($money, $rate['range'])) ?></strong>
                <p><?= $escape($guide['sizes'][$size]) ?></p>
                <a href="/get-quote?size=<?= $size ?>">Get a <?= $escape($rate['label']) ?> quote</a>
            </article>
        <?php endforeach ?>
    </div>
<?php endif ?>
<h2>Starting prices by service</h2>
<ul class="service-rates">
    <?php foreach ($services as $row): ?>
        <li><a href="/services/<?= rawurlencode($row['slug']) ?>"><?= $escape($row['name']) ?></a>
            <strong><?= $row['starting_price'] ? 'From '.$money($row['starting_price']) : 'On request' ?></strong></li>
    <?php endforeach ?>
</ul>
<?php foreach ($guide['questions'] as $question): ?>
    <h2><?= $escape($question['title']) ?></h2>
    <p><?= $escape($question['text']) ?></p>
<?php endforeach ?>
