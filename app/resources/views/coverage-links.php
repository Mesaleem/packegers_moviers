<?php if ($path === '/locations' && $seo['areas']): ?>
    <h2>Choose your pickup area</h2>
    <div class="pickup-zones">
        <?php foreach ($seo['areas'] as $zone): ?>
            <div>
                <h3><?= $escape($zone['zone']) ?></h3>
                <div>
                    <?php foreach ($zone['areas'] as $area): ?>
                        <a href="/get-quote?from=<?= rawurlencode($area['pickup']) ?>"><?= $escape($area['name']) ?></a>
                    <?php endforeach ?>
                </div>
            </div>
        <?php endforeach ?>
    </div>
<?php endif ?>
<?php if ($entry): ?>
    <?php foreach ($seo['serviceLinks']->{$entry['kind']} ?? [] as $related): ?>
        <a href="<?= $escape($related['path']) ?>"><?= $escape($related['name']) ?></a>
    <?php endforeach ?>
<?php endif ?>
<?php if ($entry || $service || in_array($path, ['/', '/services'], true)): ?>
    <?php foreach ($seo['groups'] as $kind => $labels): ?>
        <?php if ($service && ! in_array($path, array_column($seo['serviceLinks']->{$kind} ?? [], 'path'), true)) {
            continue;
        } ?>
        <?php if (! $entry && ! (array) $seo['items'] && $seo['areas']): ?>
            <h2>Where are you moving from?</h2>
            <p><?= $escape(implode(' · ', array_column($seo['areas'], 'zone'))) ?></p>
            <a href="/locations">Choose your pickup area</a>
            <?php continue; ?>
        <?php endif ?>
        <h2><a href="/<?= $escape($kind) ?>"><?= $escape($labels[0]) ?></a></h2>
        <ul>
            <?php
            $links = ($entry['kind'] ?? null) === $kind ? ($seo['related']->{$path} ?? null) : null;
            if ($links === null) {
                $links = [];
                foreach ($seo['items'] as $href => $row) {
                    if ($row['kind'] === $kind && $href !== $path && ! isset($seo['plans']->{$path}['links']->{$href})) {
                        $links[] = $href;
                        if (count($links) === 4) {
                            break;
                        }
                    }
                }
            }
            ?>
            <?php foreach ($links as $href): ?>
                <li><a href="<?= $escape($href) ?>"><?= $escape($seo['items']->{$href}['heading']) ?></a></li>
            <?php endforeach ?>
        </ul>
    <?php endforeach ?>
<?php endif ?>
