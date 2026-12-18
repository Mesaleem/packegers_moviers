<?php

namespace App\Services;

/**
 * Rule-based indicative price range. Not a binding quote - the final price
 * comes after a survey. Rates live in config/company.php.
 */
class MoveEstimator
{
    /**
     * @return array{min:int,max:int,breakdown:array<int,array{label:string,min:int,max:int}>}
     */
    public function estimate(string $houseSize, int $distanceKm = 0, ?string $vehicle = null, bool $premiumPacking = false): array
    {
        $pricing = config('company.pricing');
        $size = $pricing['sizes'][$houseSize] ?? null;

        if (! $size) {
            throw new \InvalidArgumentException("Unknown house size [$houseSize].");
        }

        $extraKm = max(0, $distanceKm - $pricing['local_km']);
        $breakdown = [];

        [$min, $max] = $this->line($size['local'], $size['per_km'], $extraKm);
        if ($premiumPacking) {
            $min = (int) round($min * $pricing['premium_packing_factor']);
            $max = (int) round($max * $pricing['premium_packing_factor']);
        }
        $breakdown[] = [
            'label' => $size['label'].($premiumPacking ? ' - premium packing' : ' - standard packing'),
            'min' => $min,
            'max' => $max,
        ];

        if ($vehicle && isset($pricing[$vehicle])) {
            [$vMin, $vMax] = $this->line($pricing[$vehicle]['local'], $pricing[$vehicle]['per_km'], $extraKm);
            $breakdown[] = ['label' => ucfirst($vehicle).' transport', 'min' => $vMin, 'max' => $vMax];
        }

        return [
            'min' => $this->roundTo(array_sum(array_column($breakdown, 'min')), 500),
            'max' => $this->roundTo(array_sum(array_column($breakdown, 'max')), 500),
            'breakdown' => $breakdown,
        ];
    }

    /** @param array{0:int,1:int} $local */
    private function line(array $local, int $perKm, int $extraKm): array
    {
        $extra = $perKm * $extraKm;

        // Long distance gets a wider upper band (tolls, fuel, part-load vs full truck).
        return [(int) ($local[0] + $extra), (int) ($local[1] + $extra * 1.2)];
    }

    private function roundTo(int $value, int $step): int
    {
        return (int) (round($value / $step) * $step);
    }
}
