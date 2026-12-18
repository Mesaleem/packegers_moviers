<?php

namespace Tests\Feature;

use App\Models\User;
use App\Support\SiteSettings;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class LogoTest extends TestCase
{
    use RefreshDatabase;

    private const ENDPOINT = '/api/v1/admin/settings/logo';

    private const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

    private string $root;

    protected function setUp(): void
    {
        parent::setUp();
        $this->root = storage_path('framework/testing/logos-'.bin2hex(random_bytes(8)));
        File::ensureDirectoryExists($this->root);
        config(['filesystems.disks.public.root' => $this->root, 'app.key' => 'base64:'.base64_encode(random_bytes(32))]);
        Sanctum::actingAs(User::factory()->create(['is_admin' => true]));
    }

    protected function tearDown(): void
    {
        File::deleteDirectory($this->root);
        parent::tearDown();
    }

    private function image(?string $contents = null, string $name = 'logo.png'): UploadedFile
    {
        $path = tempnam($this->root, 'test-upload-');
        file_put_contents($path, $contents ?? base64_decode(self::PNG));

        return new UploadedFile($path, $name, 'image/png', UPLOAD_ERR_OK, true);
    }

    public function test_unsupported_and_oversized_files_do_not_replace_the_logo(): void
    {
        $this->postJson(self::ENDPOINT, ['logo' => $this->image()])->assertOk();
        $old = SiteSettings::get('logo_path');
        foreach ([
            $this->image('<svg></svg>'),
            $this->image('plain text', 'logo.webp'),
            $this->image(null, 'logo.php'),
            $this->image(str_repeat('a', 1024 * 1024 + 1)),
        ] as $file) {
            $this->postJson(self::ENDPOINT, ['logo' => $file])->assertUnprocessable()->assertJsonValidationErrors('logo');
        }
        $this->assertSame($old, SiteSettings::get('logo_path'));
        $this->assertFileExists($this->root.'/'.$old);
        $this->assertCount(1, File::files($this->root.'/logos'));
    }

    public function test_failed_disk_or_settings_write_retains_the_existing_file(): void
    {
        $this->postJson(self::ENDPOINT, ['logo' => $this->image()])->assertOk();
        $old = SiteSettings::get('logo_path');
        $blocked = $this->root.'/not-a-directory';
        file_put_contents($blocked, 'cannot be a directory');
        config(['filesystems.disks.public.root' => $blocked]);
        $this->postJson(self::ENDPOINT, ['logo' => $this->image()])
            ->assertStatus(503)->assertJsonStructure(['errors' => ['logo']])->assertDontSee('not-a-directory');
        config(['filesystems.disks.public.root' => $this->root]);
        $this->assertSame($old, SiteSettings::get('logo_path'));
        $this->assertFileExists($this->root.'/'.$old);

        DB::statement("CREATE TRIGGER reject_logo BEFORE UPDATE ON settings WHEN OLD.key = 'logo_path' BEGIN SELECT RAISE(ABORT, 'test failure'); END");
        $this->postJson(self::ENDPOINT, ['logo' => $this->image()])->assertStatus(503)->assertDontSee('test failure');
        $this->assertSame($old, SiteSettings::get('logo_path'));
        $this->assertFileExists($this->root.'/'.$old);
        $this->assertCount(1, File::files($this->root.'/logos'));
    }

    public function test_logo_upload_replacement_and_removal(): void
    {
        $this->withoutExceptionHandling();
        $response = $this->postJson(self::ENDPOINT, ['logo' => $this->image()])->assertOk();
        $url = $response->json('data.logo_url');
        $old = SiteSettings::get('logo_path');
        $this->assertNotEmpty($url);
        $this->assertFileExists($this->root.'/'.$old);
        $this->getJson('/api/v1/settings')->assertOk()->assertJsonPath('data.logo_url', $url);
        $this->postJson(self::ENDPOINT, ['logo' => $this->image()])->assertOk();
        $this->assertFileDoesNotExist($this->root.'/'.$old);
        $new = SiteSettings::get('logo_path');
        $this->assertNotSame($new, $old);
        $this->deleteJson(self::ENDPOINT)->assertOk()->assertJsonPath('data.logo_url', null);
        $this->assertFileDoesNotExist($this->root.'/'.$new);
    }
}
