<?php

/*
|--------------------------------------------------------------------------
| Company / brand settings
|--------------------------------------------------------------------------
| Everything the website shows about the business comes from here, so the
| brand can be changed from .env without touching code.
*/

return [
    'name' => env('COMPANY_NAME', 'ShiftEasy Packers & Movers'),
    'short_name' => env('COMPANY_SHORT_NAME', 'ShiftEasy'),
    'tagline' => env('COMPANY_TAGLINE', 'Mumbai\'s careful movers - packed right, delivered on time.'),
    'phone' => env('COMPANY_PHONE', '+91 90000 00000'),
    'whatsapp' => env('COMPANY_WHATSAPP', '919000000000'),
    'email' => env('COMPANY_EMAIL', 'hello@example.com'),
    'address' => env('COMPANY_ADDRESS', 'Office address, Andheri East, Mumbai 400069'),
    'hours' => env('COMPANY_HOURS', 'Mon-Sun, 8:00 AM - 9:00 PM'),
    'gstin' => env('COMPANY_GSTIN'),
    'founded' => env('COMPANY_FOUNDED_YEAR'),

    /*
    | Indicative pricing used by the online estimator (INR).
    | local = min/max for a move within Mumbai, Thane & Navi Mumbai (up to local_km).
    | per_km = extra charge per km beyond local_km.
    */
    'pricing' => [
        'local_km' => 50,
        'sizes' => [
            '1rk' => ['label' => '1 RK', 'local' => [4000, 7000], 'per_km' => 22],
            '1bhk' => ['label' => '1 BHK', 'local' => [6000, 11000], 'per_km' => 30],
            '2bhk' => ['label' => '2 BHK', 'local' => [9000, 16000], 'per_km' => 40],
            '3bhk' => ['label' => '3 BHK', 'local' => [13000, 24000], 'per_km' => 52],
            '4bhk' => ['label' => '4 BHK+', 'local' => [18000, 32000], 'per_km' => 65],
            'villa' => ['label' => 'Villa / Bungalow', 'local' => [25000, 45000], 'per_km' => 80],
            'office' => ['label' => 'Office (small)', 'local' => [15000, 50000], 'per_km' => 70],
        ],
        'car' => ['local' => [3500, 6000], 'per_km' => 9],
        'bike' => ['local' => [1500, 2800], 'per_km' => 4],
        'premium_packing_factor' => 1.25,
    ],
];
