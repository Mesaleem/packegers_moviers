<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\SeoPage;
use App\Models\Service;
use App\Support\PublicSite;
use App\Support\SeoCatalog;
use App\Support\SiteSettings;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class SeoController extends Controller
{
    private const META = [
        'meta_title' => 'present|nullable|string|max:150',
        'meta_description' => 'present|nullable|string|max:320',
    ];

    public function index(Request $request): array
    {
        return SeoCatalog::dashboard($request->user()->is_super_admin);
    }

    public function metadata(Request $request, string $key): array
    {
        $pages = SeoCatalog::editable(Service::active()->get()->toArray());
        abort_unless(isset($pages[$key]), 404);
        $meta = $request->validate(self::META);
        SiteSettings::set(['seo_'.$key => json_encode($meta, JSON_THROW_ON_ERROR)]);

        return $this->index($request);
    }

    public function save(Request $request, ?SeoPage $entry = null): array
    {
        $entry ??= new SeoPage;
        $kind = $request->validate(['kind' => ['required', Rule::in(['locations', 'routes'])]])['kind'];
        $route = $kind === 'routes';
        $data = $request->validate([
            ...self::META,
            'origin' => 'required|string|max:90',
            'destination' => [$route ? 'required' : 'prohibited', 'nullable', 'string', 'max:90'],
            'heading' => 'required|string|max:160',
            'summary' => 'required|string|max:320',
            'body' => 'required|string|max:20000',
            'published' => 'required|boolean',
            'slug' => ['required', 'string', 'max:120', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/',
                Rule::unique('seo_pages')->where('kind', $kind)->ignore($entry)],
        ]);
        if ($route && Str::lower($data['origin']) === Str::lower($data['destination'])) {
            throw ValidationException::withMessages(['destination' => 'Choose a different delivery city.']);
        }
        if ($entry->exists && ($kind !== $entry->kind || ($entry->first_published_at && $entry->slug !== $data['slug']))) {
            throw ValidationException::withMessages(['slug' => 'Keep the original page type and published URL.']);
        }
        $entry->fill(['kind' => $kind, ...$data]);
        if ($entry->published && ! $entry->first_published_at) {
            $entry->first_published_at = now();
        }
        $entry->save();

        return $this->index($request);
    }

    public function destroy(Request $request, SeoPage $entry): array
    {
        abort_if($entry->published, 422, 'Unpublish this page before deleting it.');
        $entry->delete();

        return $this->index($request);
    }

    public function listings(Request $request): array
    {
        $values = $request->validate([
            'listings' => 'present|array|max:30',
            'listings.*' => 'array:name,url,state,checked,official',
            'listings.*.official' => 'sometimes|boolean',
            'listings.*.name' => 'required|string|max:100|distinct:ignore_case',
            'listings.*.url' => 'present|nullable|url:https|max:1000',
            'listings.*.state' => ['required', Rule::in(['planned', 'pending', 'live', 'fix'])],
            'listings.*.checked' => 'present|nullable|date_format:Y-m-d|before_or_equal:today',
            'review_url' => ['sometimes', 'nullable', 'url:https', 'max:1000',
                'regex:~^https://(?:g\.page/r/[\w-]+/review|(?:(?:www|search)\.)?google\.com/local/writereview\?placeid=[\w-]+|maps\.app\.goo\.gl/[\w-]+)(?:[/?&#].*)?$~i'],
        ]);
        foreach ($values['listings'] as $row) {
            if (! empty($row['official']) && ($row['state'] !== 'live' || parse_url($row['url'] ?? '', PHP_URL_USER) !== null)) {
                throw ValidationException::withMessages(['listings' => 'Only publish a checked, live business profile with a public URL.']);
            }
            if ($row['state'] === 'live' && (! $row['url'] || ! $row['checked'])) {
                throw ValidationException::withMessages(['listings' => 'Add the public URL and check date for each live listing.']);
            }
        }
        $settings = ['seo_listings' => $values['listings']];
        if (array_key_exists('review_url', $values)) {
            $settings['seo_review_url'] = $values['review_url'];
        }
        SiteSettings::set($settings);

        return $this->index($request);
    }

    public function google(Request $request): array
    {
        $values = $request->validate([
            'keywords' => 'sometimes|array|min:1|max:50',
            'keywords.*' => ['required', 'string', 'max:80', 'distinct:ignore_case', 'regex:/^[^\\x00-\\x1F\\x7F]+$/u'],
            'verification' => ['present', 'nullable', 'string', 'max:160', 'regex:/^[A-Za-z0-9_-]+$/'],
            'measurement' => ['present', 'nullable', 'string', 'regex:/^G-[A-Z0-9]{6,20}$/'],
            'property' => ['present', 'nullable', 'string', 'regex:/^[1-9][0-9]{3,17}$/'],
            'search_site' => ['required', Rule::in([PublicSite::ORIGIN.'/', 'sc-domain:gharshift.in'])],
        ]);
        if (isset($values['keywords'])) {
            $values['keywords'] = array_map(static fn ($term) => mb_strtolower(trim($term)), $values['keywords']);
        }
        SiteSettings::set(collect($values)->mapWithKeys(fn ($value, $key) => ['seo_'.$key => $value])->all());

        return $this->index($request);
    }
}
