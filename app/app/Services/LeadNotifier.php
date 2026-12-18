<?php

namespace App\Services;

use App\Models\ContactMessage;
use App\Models\QuoteRequest;
use App\Support\SiteSettings;
use Illuminate\Mail\Mailer;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

/**
 * Sends email alerts using the SMTP settings saved in the admin panel.
 */
class LeadNotifier
{
    public function newLead(QuoteRequest $q): void
    {
        $callback = $q->callback_type === 'scheduled' && $q->callback_at
            ? 'Scheduled: '.$q->callback_at->format('D, j M Y g:i A')
            : 'CALL NOW';

        $rows = [
            'Reference' => $q->reference,
            'Name' => $q->name,
            'Mobile' => $q->phone,
            'Callback' => $callback,
            'From' => $q->from_location,
            'To' => $q->to_location,
            'Move type' => $q->move_type,
            'Size' => $q->house_size ?? '-',
            'Distance' => $q->distance_km ? $q->distance_km.' km' : '-',
            'Car / bike' => $q->needs_vehicle_transport ? 'Yes' : 'No',
            'Storage' => $q->needs_storage ? 'Yes' : 'No',
            'Items to move' => $q->notes ?: '-',
        ];

        $this->sendToTeam("New lead: {$q->name} ({$q->phone}) - {$callback}", 'New moving enquiry', $rows);
    }

    public function newMessage(ContactMessage $m): void
    {
        $this->sendToTeam("New message from {$m->name} ({$m->phone})", 'New contact message', [
            'Name' => $m->name,
            'Mobile' => $m->phone,
            'Email' => $m->email ?? '-',
            'Subject' => $m->subject ?? '-',
            'Message' => $m->message,
        ]);
    }

    /** Admin password-reset email. Throws if SMTP fails, so the caller can log it. */
    public function passwordReset(string $to, string $name, string $url): void
    {
        $company = e(SiteSettings::get('name'));
        $html = '<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto">'
            .'<h2 style="color:#16181a">Reset your admin password</h2>'
            .'<p>Hi '.e($name).', someone asked to reset the password for the '.$company.' admin panel.</p>'
            .'<p><a href="'.e($url).'" style="display:inline-block;background:#16181a;color:#fff;padding:12px 18px;text-decoration:none">Choose a new password</a></p>'
            .'<p style="color:#667">This link works once and expires in 60 minutes. If you did not ask for this, ignore this email; your password stays the same.</p>'
            .'</div>';

        $this->mailer()->html($html, fn ($m) => $m->to($to)->subject('Reset your admin password – '.SiteSettings::get('name')));
    }

    /** Sends a test email. Throws with the SMTP error so the admin can see what is wrong. */
    public function test(string $to): void
    {
        $this->mailer()->html(
            $this->html('Test email', ['Result' => 'Your email settings work. New leads will be emailed to: '.(implode(', ', SiteSettings::notifyEmails()) ?: '(no recipients set)')]),
            fn ($m) => $m->to($to)->subject('Test email from '.SiteSettings::get('name'))
        );
    }

    /** @param array<string,string> $rows */
    private function sendToTeam(string $subject, string $title, array $rows): void
    {
        $to = SiteSettings::notifyEmails();
        if (! SiteSettings::get('mail_enabled') || ! $to || ! SiteSettings::get('mail_host')) {
            return;
        }

        try {
            $this->mailer()->html($this->html($title, $rows), fn ($m) => $m->to($to)->subject($subject));
        } catch (\Throwable $e) {
            Log::warning('Lead email failed: '.$e->getMessage());
        }
    }

    /** Build an SMTP mailer from the admin settings at runtime. */
    private function mailer(): Mailer
    {
        $s = SiteSettings::mail();
        if (! $s['mail_host']) {
            throw new \RuntimeException('SMTP host is not set.');
        }

        config([
            'mail.mailers.admin_smtp' => [
                'transport' => 'smtp',
                'scheme' => $s['mail_encryption'] === 'ssl' ? 'smtps' : 'smtp',
                'host' => $s['mail_host'],
                'port' => $s['mail_port'],
                'username' => $s['mail_username'],
                'password' => SiteSettings::mailPassword(),
                'timeout' => 15,
            ],
            'mail.from' => [
                'address' => $s['mail_from_address'] ?: $s['mail_username'],
                'name' => $s['mail_from_name'],
            ],
        ]);
        Mail::purge('admin_smtp'); // drop any cached transport with old settings

        return Mail::mailer('admin_smtp');
    }

    /** @param array<string,string> $rows */
    private function html(string $title, array $rows): string
    {
        $company = e(SiteSettings::get('name'));
        $trs = collect($rows)->map(fn ($v, $k) => '<tr><td style="padding:8px 12px;color:#667;border-bottom:1px solid #eee;white-space:nowrap">'.e($k).'</td><td style="padding:8px 12px;border-bottom:1px solid #eee;font-weight:600">'.nl2br(e((string) $v)).'</td></tr>')->implode('');

        $admin = rtrim((string) config('app.frontend_url', ''), '/');
        $link = $admin ? '<p style="margin-top:18px"><a href="'.e($admin).'/admin/leads" style="background:#0f3d3e;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none">Open admin panel</a></p>' : '';

        return '<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto"><h2 style="color:#0f3d3e">'.e($title).'</h2><table style="border-collapse:collapse;width:100%">'.$trs.'</table>'.$link.'<p style="color:#999;font-size:12px;margin-top:24px">Sent by the '.$company.' website.</p></div>';
    }
}
