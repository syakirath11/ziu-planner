<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
{
    Schema::table('users', function (Blueprint $table) {
        $table->string('username')->unique()->after('id');

        $table->dropColumn('name');
        $table->dropColumn('email');
        $table->dropColumn('email_verified_at');
    });
}

public function down(): void
{
    Schema::table('users', function (Blueprint $table) {
        $table->string('name')->nullable();
        $table->string('email')->nullable()->unique();
        $table->timestamp('email_verified_at')->nullable();

        $table->dropColumn('username');
    });
}
};
