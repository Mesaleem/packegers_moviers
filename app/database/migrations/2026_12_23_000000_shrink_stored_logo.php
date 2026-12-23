<?php

use App\Support\LogoStorage;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    public function up(): void
    {
        LogoStorage::shrinkStored();
    }

    public function down(): void
    {
        // The resized logo stays in use. The original file is still in the logos folder.
    }
};
