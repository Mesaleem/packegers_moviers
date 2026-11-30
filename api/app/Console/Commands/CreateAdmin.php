<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Validator;

use function Laravel\Prompts\password;

class CreateAdmin extends Command
{
    protected $signature = 'admin:create {email} {--name=Admin} {--password= : Leave empty to be asked}';

    protected $description = 'Create an admin user (or reset an existing user\'s password and make them admin)';

    public function handle(): int
    {
        $email = $this->argument('email');
        $password = $this->option('password') ?: password('Password (min 10 chars)', required: true);

        $v = Validator::make(compact('email', 'password'), [
            'email' => ['required', 'email'],
            'password' => ['required', 'string', 'min:10'],
        ]);
        if ($v->fails()) {
            foreach ($v->errors()->all() as $e) {
                $this->error($e);
            }

            return self::FAILURE;
        }

        $user = User::updateOrCreate(
            ['email' => $email],
            ['name' => $this->option('name'), 'password' => $password, 'is_admin' => true]
        );

        $this->info("Admin ready: {$user->email}");

        return self::SUCCESS;
    }
}
