describe('AgriTrace — Front End E2E Testing', () => {
  const DEFAULT_PASSWORD = 'Password123!';

  it('FE-01 (Positif): Penelusuran publik di /telusuri dengan LOT-20261120-001 menampilkan info produk, peta Leaflet, dan timeline proses', () => {
    cy.visit('/telusuri');
    cy.contains('h1', 'Telusuri Asal-Usul Produk').should('be.visible');

    cy.get('#trace-code-input').clear().type('LOT-20261120-001');
    cy.contains('button[type="submit"]', 'Cek Ketertelusuran Produk').click();

    // Verifikasi navigasi ke halaman hasil trace
    cy.url().should('include', '/trace/LOT-20261120-001');

    // 1. Badge verifikasi & info komoditas
    cy.contains('QR Code Asli & Terverifikasi AgriTrace').should('be.visible');
    cy.contains('h1', 'Kopi Arabika Java Preanger').should('be.visible');
    cy.contains('Sigararutang').should('be.visible');
    cy.contains('BTC-20260910-001').should('be.visible');
    cy.contains('LOT-20261120-001').should('be.visible');

    // 2. Identitas produsen publik
    cy.contains('Budi Santoso').should('be.visible');
    cy.contains('Kelompok Tani Harapan Mukti').should('be.visible');

    // 3. Peta interaktif Leaflet & info asal lahan
    cy.contains('h2', 'Asal Lahan Pertanian & Peta Lokasi').should('be.visible');
    cy.contains('Kebun Lereng Tangkuban Blok A').should('be.visible');
    cy.get('.leaflet-container').should('be.visible');
    cy.get('.agritrace-custom-pin').should('exist');

    // 4. Timeline kronologis proses budidaya
    cy.contains('h2', 'Timeline Kronologis Proses Budidaya').should('be.visible');
    cy.contains('Pengolahan Lahan').should('be.visible');
    cy.contains('Penanaman').should('be.visible');
    cy.contains('Pemupukan').should('be.visible');
  });

  it('FE-02 (Negatif): Penelusuran kode QR nonaktif (LOT-20261125-001) dan kode tidak ditemukan menampilkan pesan peringatan', () => {
    // Kasus A: QR Code Dinonaktifkan oleh Admin
    cy.visit('/telusuri');
    cy.get('#trace-code-input').clear().type('LOT-20261125-001');
    cy.contains('button[type="submit"]', 'Cek Ketertelusuran Produk').click();

    cy.url().should('include', '/trace/LOT-20261125-001');
    cy.contains('QR Code Dinonaktifkan').should('be.visible');
    cy.contains('h1', 'Peringatan: QR Code Produk Tidak Aktif').should('be.visible');
    cy.contains('Catatan Moderasi Admin:').should('be.visible');

    // Kembali ke halaman /telusuri lewat tombol aksi
    cy.contains('a', 'Kembali ke Halaman Telusuri').click();
    cy.url().should('include', '/telusuri');

    // Kasus B: Kode tidak ditemukan di sistem
    cy.get('#trace-code-input').clear().type('LOT-99999999-999');
    cy.contains('button[type="submit"]', 'Cek Ketertelusuran Produk').click();

    cy.url().should('include', '/trace/LOT-99999999-999');
    cy.contains('Kode Tidak Ditemukan').should('be.visible');
    cy.contains('h1', 'Data Produk Tidak Ditemukan').should('be.visible');
  });

  it('FE-03 (Positif): Login Petani aktif (budi@agritrace.id) berhasil redirect ke /petani/dashboard', () => {
    cy.loginViaUi('budi@agritrace.id', DEFAULT_PASSWORD);

    cy.url().should('include', '/petani/dashboard');
    cy.contains('h1', 'Halo, Budi Santoso!').should('be.visible');
    cy.contains('Lahan Aktif').should('be.visible');
    cy.contains('Katalog Produk').should('be.visible');
    cy.contains('Batch Produksi').should('be.visible');
    cy.window().its('localStorage.agritrace_token').should('be.a', 'string').and('not.be.empty');
  });

  it('FE-04 (Negatif): Validasi form login (submit kosong & password salah) menampilkan pesan error', () => {
    cy.visit('/login');

    // 1. Submit dalam keadaan kosong -> tertahan validasi HTML5 required dan tetap di /login
    cy.contains('button[type="submit"]', 'Masuk Sekarang').click();
    cy.url().should('include', '/login');
    cy.get('input[type="email"]').then(($input) => {
      expect($input[0].checkValidity()).to.eq(false);
    });

    // 2. Submit dengan password salah -> menampilkan toast pesan error dari backend
    cy.get('input[type="email"]').clear().type('budi@agritrace.id');
    cy.get('input[type="password"]').clear().type('PasswordSalah999!');
    cy.contains('button[type="submit"]', 'Masuk Sekarang').click();

    cy.get('[role="alert"]')
      .should('be.visible')
      .and('contain.text', 'Email atau password yang Anda masukkan salah.');
    cy.url().should('include', '/login');
  });

  it('FE-05 (Negatif): Login Petani PENDING (agus.pending@agritrace.id) diarahkan ke halaman status verifikasi dan diblokir saat mengakses /petani/lahan', () => {
    cy.loginViaUi('agus.pending@agritrace.id', DEFAULT_PASSWORD);

    // Harus diarahkan otomatis ke halaman status verifikasi
    cy.url().should('include', '/petani/status-verifikasi');
    cy.contains('Menunggu Verifikasi Admin').should('be.visible');
    cy.contains('h1', 'Akun Sedang Ditinjau Administrator').should('be.visible');

    // Percobaan akses langsung ke rute operasional /petani/lahan wajib diblokir dan dikembalikan
    cy.visit('/petani/lahan');
    cy.url().should('include', '/petani/status-verifikasi');
    cy.contains('Akun Sedang Ditinjau Administrator').should('be.visible');
  });

  it('FE-06 (Positif): Petani aktif membuat produk baru lewat form /petani/produk/tambah dan berhasil tampil di daftar produk', () => {
    const uniqueProductName = `Melon Golden Cypress ${Date.now()}`;

    cy.loginViaUi('budi@agritrace.id', DEFAULT_PASSWORD);
    cy.url().should('include', '/petani/dashboard');

    cy.visit('/petani/produk/tambah');
    cy.contains('h1', 'Tambah Produk Komoditas').should('be.visible');

    cy.get('input[placeholder*="Contoh: Kopi Arabika"]').clear().type(uniqueProductName);
    cy.get('input[list="category-list"]').clear().type('Buah-buahan');
    cy.get('input[placeholder*="Contoh: Sigararutang"]').clear().type('Golden Aroma');
    cy.get('input[list="unit-list"]').clear().type('kg');
    cy.get('textarea[placeholder*="Jelaskan keunggulan"]')
      .clear()
      .type('Komoditas uji otomatis melalui Cypress E2E.');

    cy.contains('button[type="submit"]', 'Simpan Produk').click();

    // Redirect ke daftar katalog produk dan produk baru tampil
    cy.url().should('match', /\/petani\/produk$/);
    cy.contains('h3', uniqueProductName).should('be.visible');

    // Bersihkan kembali produk uji melalui UI agar database tetap bersih untuk run berikutnya
    cy.contains('h3', uniqueProductName)
      .closest('div.bg-white')
      .within(() => {
        cy.contains('button', 'Hapus').click();
      });

    cy.contains('button', 'Ya, Hapus Produk').click();
    cy.contains('h3', uniqueProductName).should('not.exist');
  });

  it('FE-07 (Positif): Login Admin (admin@agritrace.id) berhasil mengakses /admin/dashboard dan navigasi ke /admin/pengguna serta /admin/qr-codes', () => {
    cy.loginViaUi('admin@agritrace.id', DEFAULT_PASSWORD);

    // 1. Dashboard Admin
    cy.url().should('include', '/admin/dashboard');
    cy.contains('h1', 'Dashboard Pengawasan Sistem').should('be.visible');
    cy.contains('Menunggu Verifikasi').should('be.visible');
    cy.contains('Petani Aktif').should('be.visible');

    // 2. Navigasi ke Manajemen Pengguna
    cy.contains('a', 'Verifikasi & Pengguna').click();
    cy.url().should('include', '/admin/pengguna');
    cy.contains('h1', 'Verifikasi & Manajemen Pengguna').should('be.visible');
    cy.contains('Budi Santoso').should('be.visible');
    cy.contains('Agus Pratama').should('be.visible');

    // 3. Navigasi ke Moderasi QR Code
    cy.contains('a', 'Moderasi QR Code').click();
    cy.url().should('include', '/admin/qr-codes');
    cy.contains('h1', 'Moderasi & Daftar Seluruh QR Code').should('be.visible');
    cy.contains('LOT-20261120-001').should('be.visible');
  });
});
