describe('AgriTrace — Back End REST API Testing', () => {
  const apiUrl = () => {
    if (typeof Cypress.expose === 'function') {
      return Cypress.expose('apiUrl') || 'http://localhost:5000/api';
    }
    return Cypress.env('apiUrl') || 'http://localhost:5000/api';
  };
  const DEFAULT_PASSWORD = 'Password123!';

  const getToken = (email, password = DEFAULT_PASSWORD) => {
    return cy
      .request({
        method: 'POST',
        url: `${apiUrl()}/auth/login`,
        body: { email, password },
      })
      .then((res) => {
        expect(res.status).to.eq(200);
        return res.body.data.token;
      });
  };

  it('BE-01 (Positif): POST /api/auth/login akun valid mengembalikan status 200 dan JWT token', () => {
    cy.request({
      method: 'POST',
      url: `${apiUrl()}/auth/login`,
      body: {
        email: 'budi@agritrace.id',
        password: DEFAULT_PASSWORD,
      },
    }).then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body).to.have.property('success', true);
      expect(res.body.data).to.have.property('token');
      expect(res.body.data.token).to.be.a('string').and.not.be.empty;
      expect(res.body.data.user).to.include({
        email: 'budi@agritrace.id',
        role: 'PETANI',
        status: 'ACTIVE',
      });
      expect(res.body.data.user).to.not.have.property('passwordHash');
    });
  });

  it('BE-02 (Negatif): POST /api/auth/login akun INACTIVE (doni.nonaktif@agritrace.id) ditolak dengan status 403', () => {
    cy.request({
      method: 'POST',
      url: `${apiUrl()}/auth/login`,
      failOnStatusCode: false,
      body: {
        email: 'doni.nonaktif@agritrace.id',
        password: DEFAULT_PASSWORD,
      },
    }).then((res) => {
      expect(res.status).to.eq(403);
      expect(res.body).to.have.property('success', false);
      expect(res.body).to.have.property('code', 'ACCOUNT_INACTIVE');
    });
  });

  it('BE-03 (Positif): GET /api/trace/LOT-20261120-001 mengembalikan status 200 tanpa mengekspos email, nomor HP, atau alamat rumah petani', () => {
    cy.request({
      method: 'GET',
      url: `${apiUrl()}/trace/LOT-20261120-001`,
    }).then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body).to.have.property('success', true);

      const { verification, product, batch, harvest, producer, land, timeline } = res.body.data;

      expect(verification.isVerified).to.eq(true);
      expect(verification.qrStatus).to.eq('ACTIVE');
      expect(product.name).to.eq('Kopi Arabika Java Preanger');
      expect(batch.batchCode).to.eq('BTC-20260910-001');
      expect(harvest.lotCode).to.eq('LOT-20261120-001');
      expect(land).to.have.all.keys(
        'name',
        'address',
        'latitude',
        'longitude',
        'area',
        'areaUnit',
        'soilType',
        'photoUrl'
      );
      expect(timeline).to.be.an('array').and.have.length.greaterThan(0);

      // Verifikasi ketat hanya nama petani & kelompok tani pada producer
      expect(producer).to.deep.equal({
        farmerName: 'Budi Santoso',
        farmerGroup: 'Kelompok Tani Harapan Mukti',
      });
      expect(producer).to.not.have.property('email');
      expect(producer).to.not.have.property('phone');
      expect(producer).to.not.have.property('address');

      // Pastikan seluruh payload mentah bebas dari kebocoran PII petani
      const serialized = JSON.stringify(res.body);
      expect(serialized).to.not.include('budi@agritrace.id');
      expect(serialized).to.not.include('081234567890');
      expect(serialized).to.not.include('Alamat Rumah Pribadi');
    });
  });

  it('BE-04 (Negatif): GET /api/trace untuk QR nonaktif mengembalikan 403 dan kode tidak terdaftar mengembalikan 404', () => {
    // 1. QR Code Dinonaktifkan oleh Admin -> 403
    cy.request({
      method: 'GET',
      url: `${apiUrl()}/trace/LOT-20261125-001`,
      failOnStatusCode: false,
    }).then((res) => {
      expect(res.status).to.eq(403);
      expect(res.body).to.have.property('success', false);
      expect(res.body).to.have.property('code', 'QR_INACTIVE');
    });

    // 2. Kode tidak ditemukan -> 404
    cy.request({
      method: 'GET',
      url: `${apiUrl()}/trace/TIDAK-ADA`,
      failOnStatusCode: false,
    }).then((res) => {
      expect(res.status).to.eq(404);
      expect(res.body).to.have.property('success', false);
      expect(res.body).to.have.property('code', 'QR_NOT_FOUND');
    });
  });

  it('BE-05 (Negatif): GET /api/lands menggunakan token Petani PENDING ditolak dengan status 403', () => {
    getToken('agus.pending@agritrace.id').then((pendingToken) => {
      cy.request({
        method: 'GET',
        url: `${apiUrl()}/lands`,
        failOnStatusCode: false,
        headers: {
          Authorization: `Bearer ${pendingToken}`,
        },
      }).then((res) => {
        expect(res.status).to.eq(403);
        expect(res.body).to.have.property('success', false);
        expect(res.body).to.have.property('code', 'FARMER_PENDING');
      });
    });
  });

  it('BE-06 (Positif): POST /api/products lalu GET /api/products menggunakan token Petani aktif berhasil (201 & 200) beserta cleanup data uji', () => {
    const testProductName = `Paprika Merah API ${Date.now()}`;

    getToken('budi@agritrace.id').then((activeToken) => {
      const authHeaders = { Authorization: `Bearer ${activeToken}` };

      // 1. Buat produk baru -> 201
      cy.request({
        method: 'POST',
        url: `${apiUrl()}/products`,
        headers: authHeaders,
        body: {
          name: testProductName,
          category: 'Sayuran Buah',
          variety: 'Red Star F1',
          unit: 'kg',
          description: 'Produk sementara untuk pengujian otomatis Cypress API.',
        },
      }).then((createRes) => {
        expect(createRes.status).to.eq(201);
        expect(createRes.body).to.have.property('success', true);
        const createdId = createRes.body.data.id;
        expect(createdId).to.be.a('number');

        // 2. Ambil daftar produk -> 200 & pastikan produk baru terdaftar
        cy.request({
          method: 'GET',
          url: `${apiUrl()}/products`,
          headers: authHeaders,
        }).then((listRes) => {
          expect(listRes.status).to.eq(200);
          expect(listRes.body).to.have.property('success', true);
          expect(listRes.body.data).to.be.an('array');

          const found = listRes.body.data.find((p) => p.id === createdId);
          expect(found).to.not.be.undefined;
          expect(found.name).to.eq(testProductName);

          // 3. Cleanup: hapus kembali produk uji agar database tetap bersih
          cy.request({
            method: 'DELETE',
            url: `${apiUrl()}/products/${createdId}`,
            headers: authHeaders,
          }).then((delRes) => {
            expect(delRes.status).to.eq(200);
            expect(delRes.body).to.have.property('success', true);
          });
        });
      });
    });
  });

  it('BE-07 (Negatif): POST /api/batches/:id/processes pada batch yang sudah terkunci QR (BTC-20261005-001) ditolak dengan status 423 Locked', () => {
    getToken('budi@agritrace.id').then((activeToken) => {
      const authHeaders = { Authorization: `Bearer ${activeToken}` };

      // Cari ID batch BTC-20261005-001 milik Budi yang sudah memiliki QR Code terbit
      cy.request({
        method: 'GET',
        url: `${apiUrl()}/batches`,
        headers: authHeaders,
      }).then((batchesRes) => {
        expect(batchesRes.status).to.eq(200);
        const lockedBatch = batchesRes.body.data.find(
          (b) => b.batchCode === 'BTC-20261005-001'
        );
        expect(lockedBatch).to.not.be.undefined;
        expect(lockedBatch.isLocked).to.eq(true);

        // Coba tambahkan catatan proses produksi ke batch yang sudah terkunci -> 423
        cy.request({
          method: 'POST',
          url: `${apiUrl()}/batches/${lockedBatch.id}/processes`,
          headers: authHeaders,
          failOnStatusCode: false,
          body: {
            activityType: 'PEMUPUKAN',
            activityDate: '2026-11-15',
            description: 'Percobaan manipulasi histori setelah QR Code diterbitkan.',
          },
        }).then((procRes) => {
          expect(procRes.status).to.eq(423);
          expect(procRes.body).to.have.property('success', false);
          expect(procRes.body).to.have.property('code', 'BATCH_PROCESS_LOCKED');
        });
      });
    });
  });
});
