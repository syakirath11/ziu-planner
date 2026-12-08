import React from "react";
import { Head, useForm } from "@inertiajs/react";
import {
    LockKeyhole,
    UserRound,
    Eye,
    EyeOff,
    ArrowRight,
    ShieldCheck,
    TriangleAlert,
} from "lucide-react";

// Ganti path ini dengan file gambar Mekah kamu (taruh di public/images)
const HERO_IMAGE = "/images/mekah.jpg";

export default function Login() {
    const [showPassword, setShowPassword] = React.useState(false);
    const [capsLock, setCapsLock] = React.useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        username: "",
        password: "",
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();
        post("/login", {
            onError: () => reset("password"),
        });
    };

    const inputClass = (hasError, extra = "") =>
        `w-full h-11 pl-10 ${extra} rounded-xl bg-white border text-sm text-[#243746] placeholder:text-gray-400 outline-none transition-all ${
            hasError
                ? "border-red-400 focus:ring-4 focus:ring-red-100"
                : "border-gray-200 focus:border-[#23485d] focus:ring-4 focus:ring-[#23485d]/10"
        }`;

    return (
        <>
            <Head title="Login - ZIU Planner" />

            {/* Halaman: kartu 2 kolom di tengah layar */}
            <div className="h-[100dvh] bg-[#f1f4f7] flex flex-col items-center justify-center px-4 py-4">
              <div className="w-full max-w-[420px] lg:max-w-[900px] max-h-full lg:h-[560px] grid lg:grid-cols-2 bg-white rounded-3xl border border-gray-100 shadow-[0_20px_60px_rgba(15,35,55,0.12)] overflow-hidden">
                {/* ================= KOLOM KIRI: GAMBAR MEKAH ================= */}
                <aside className="relative hidden lg:block bg-[#173b50] overflow-hidden">
                    <img
                        src="/images/makkah-login.jpg"
                        alt="Mekah"
                        className="absolute inset-0 w-full h-full object-cover"
                        onError={(e) => (e.currentTarget.style.display = "none")}
                    />

                    {/* overlay supaya teks terbaca */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0d2636]/90 via-[#173b50]/40 to-[#173b50]/20" />

                    <div className="relative h-full flex flex-col justify-between p-8 text-white">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl bg-white/95 flex items-center justify-center">
                                <img
                                    src="/images/logoziu.png"
                                    alt="Logo ZIU"
                                    className="w-9 h-9 object-contain"
                                />
                            </div>
                            <div>
                                <p className="text-base font-bold tracking-[0.16em] leading-none">
                                    ZIU PLANNER
                                </p>
                                <p className="text-[10px] tracking-[0.2em] text-white/70 mt-1.5">
                                    TRAVEL MANAGEMENT SYSTEM
                                </p>
                            </div>
                        </div>

                        <div>
                            <div className="w-12 h-[3px] bg-[#c5a15d] rounded-full mb-4" />
                            <h2 className="text-2xl font-bold leading-tight">
                                Kelola perjalanan ibadah
                                <br />
                                dengan lebih tertata.
                            </h2>
                            <p className="text-sm text-white/75 mt-3 max-w-md leading-6">
                                Sistem terpadu untuk pengelolaan jamaah,
                                keberangkatan, dan operasional perjalanan.
                            </p>
                        </div>
                    </div>
                </aside>

                {/* ================= KOLOM KANAN: FORM ================= */}
                <section className="relative flex flex-col items-center justify-center px-7 py-6 bg-white overflow-y-auto">
                    <div className="w-full max-w-[340px]">
                        {/* Logo (hanya tampil di HP/tablet, karena kolom kiri disembunyikan) */}
                        <div className="lg:hidden flex flex-col items-center text-center mb-5">
                            <div className="w-16 h-16 rounded-2xl bg-white border border-gray-100 flex items-center justify-center mb-3">
                                <img
                                    src="/images/logoziu.png"
                                    alt="Logo ZIU"
                                    className="w-11 h-11 object-contain"
                                />
                            </div>
                            <h1 className="text-lg font-bold tracking-[0.16em] text-[#173b50] leading-none">
                                ZIU PLANNER
                            </h1>
                            <p className="text-[10px] tracking-[0.2em] text-gray-400 mt-1.5">
                                TRAVEL MANAGEMENT SYSTEM
                            </p>
                            <div className="w-10 h-[3px] bg-[#c5a15d] rounded-full mt-3" />
                        </div>

                        {/* Judul */}
                        <div className="mb-6 text-center lg:text-left">
                            <h2 className="text-2xl font-bold text-[#183448]">
                                Selamat Datang
                            </h2>
                            <p className="text-sm text-gray-500 mt-1">
                                Masuk dengan akun Anda untuk melanjutkan.
                            </p>
                        </div>

                        {/* Form */}
                        <form
                            onSubmit={submit}
                            className="space-y-4"
                            noValidate
                        >
                            {/* USERNAME */}
                            <div>
                                <label
                                    htmlFor="username"
                                    className="block text-xs font-semibold text-[#263746] mb-1.5"
                                >
                                    Username
                                </label>
                                <div className="relative">
                                    <UserRound
                                        size={17}
                                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                                    />
                                    <input
                                        id="username"
                                        type="text"
                                        value={data.username}
                                        onChange={(e) =>
                                            setData("username", e.target.value)
                                        }
                                        placeholder="Masukkan username"
                                        autoComplete="username"
                                        autoCapitalize="none"
                                        spellCheck={false}
                                        autoFocus
                                        className={inputClass(
                                            errors.username,
                                            "pr-4"
                                        )}
                                    />
                                </div>
                                {errors.username && (
                                    <p className="text-red-500 text-xs mt-1.5">
                                        {errors.username}
                                    </p>
                                )}
                            </div>

                            {/* PASSWORD */}
                            <div>
                                <label
                                    htmlFor="password"
                                    className="block text-xs font-semibold text-[#263746] mb-1.5"
                                >
                                    Password
                                </label>
                                <div className="relative">
                                    <LockKeyhole
                                        size={17}
                                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                                    />
                                    <input
                                        id="password"
                                        type={
                                            showPassword ? "text" : "password"
                                        }
                                        value={data.password}
                                        onChange={(e) =>
                                            setData("password", e.target.value)
                                        }
                                        onKeyUp={(e) =>
                                            setCapsLock(
                                                e.getModifierState("CapsLock")
                                            )
                                        }
                                        onBlur={() => setCapsLock(false)}
                                        placeholder="Masukkan password"
                                        autoComplete="current-password"
                                        className={inputClass(
                                            errors.password,
                                            "pr-11"
                                        )}
                                    />
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowPassword((v) => !v)
                                        }
                                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#23485d] transition"
                                        aria-label={
                                            showPassword
                                                ? "Sembunyikan password"
                                                : "Tampilkan password"
                                        }
                                    >
                                        {showPassword ? (
                                            <EyeOff size={17} />
                                        ) : (
                                            <Eye size={17} />
                                        )}
                                    </button>
                                </div>

                                {capsLock && (
                                    <p className="flex items-center gap-1.5 text-amber-600 text-xs mt-1.5">
                                        <TriangleAlert size={13} />
                                        Caps Lock sedang aktif
                                    </p>
                                )}
                                {errors.password && (
                                    <p className="text-red-500 text-xs mt-1.5">
                                        {errors.password}
                                    </p>
                                )}
                            </div>

                            {/* INGAT SAYA */}
                            <label className="flex items-center gap-2 text-xs text-gray-500 select-none cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={data.remember}
                                    onChange={(e) =>
                                        setData("remember", e.target.checked)
                                    }
                                    className="w-4 h-4 rounded border-gray-300 accent-[#173b50]"
                                />
                                Ingat saya di perangkat ini
                            </label>

                            {/* ERROR LOGIN */}
                            {errors.login && (
                                <div
                                    role="alert"
                                    className="bg-red-50 border border-red-100 text-red-600 rounded-xl px-3.5 py-2.5 text-xs"
                                >
                                    {errors.login}
                                </div>
                            )}

                            {/* TOMBOL */}
                            <button
                                type="submit"
                                disabled={processing}
                                className="group w-full h-11 rounded-xl bg-[#173b50] hover:bg-[#102e40] text-white font-semibold text-sm flex items-center justify-center gap-2.5 shadow-md hover:shadow-lg transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                                <span>
                                    {processing ? "Memproses..." : "Masuk"}
                                </span>
                                {!processing && (
                                    <ArrowRight
                                        size={16}
                                        className="group-hover:translate-x-1 transition-transform"
                                    />
                                )}
                            </button>
                        </form>

                        {/* Footer */}
                        <div className="mt-6 pt-4 border-t border-gray-200 flex items-center justify-center gap-2 text-gray-400">
                            <ShieldCheck size={13} />
                            <p className="text-[11px]">
                                Koneksi aman · Hanya untuk pengguna terdaftar
                            </p>
                        </div>
                    </div>
                </section>
              </div>

              <p className="mt-3 text-[11px] text-gray-400">
                  © {new Date().getFullYear()} PT Zahra Ibadah Umat
              </p>
            </div>
        </>
    );
}