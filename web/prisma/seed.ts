import {
  PrismaClient,
  Role,
  ServiceCatalogCategory,
  PaymentMethod,
  ServiceStatus,
  StockMovementType,
} from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Bengkel Peby Motor Central database (14 tables)...");

  await prisma.serviceStatusLog.deleteMany();
  await prisma.serviceOrderPart.deleteMany();
  await prisma.serviceOrder.deleteMany();
  await prisma.motor.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.posTransactionItem.deleteMany();
  await prisma.posTransaction.deleteMany();
  await prisma.priceHistory.deleteMany();
  await prisma.stockMovement.deleteMany();
  await prisma.branchStock.deleteMany();
  await prisma.sparePart.deleteMany();
  await prisma.serviceCatalog.deleteMany();
  await prisma.user.deleteMany();
  await prisma.branch.deleteMany();

  const demoWa = process.env.NEXT_PUBLIC_DEMO_WHATSAPP_NUMBER || "6281234567890";

  const [depok, jakarta, pamulang, bekasi] = await Promise.all([
    prisma.branch.create({
      data: {
        code: "DPK",
        name: "Peby Motor 1 Depok (Pusat)",
        address: "Jl. Akses UI No.94, Cimanggis, Kota Depok",
        contact: "0812-3456-7890",
        branchType: "Pusat — Bengkel Motor, Upgrade CVT & Bengkel Mobil",
        openHours: "08.00 – 18.00 WIB",
        whatsappNumber: demoWa,
        monthlyTarget: 63500000,
        badgeColor: "depok",
        imageUrl: "/assets/brand/cabang-1-depok.webp",
      },
    }),
    prisma.branch.create({
      data: {
        code: "JKT",
        name: "Peby Motor 2 Jakarta Timur",
        address: "Jl. Raya Klp. Dua Wetan RT.4 RW.8, Ciracas, Jakarta Timur",
        contact: "0812-3456-7891",
        branchType: "Cabang Motor — Servis, Spare Part & Upgrade CVT",
        openHours: "08.00 – 18.00 WIB",
        whatsappNumber: demoWa,
        monthlyTarget: 53500000,
        badgeColor: "jakarta",
        imageUrl: "/assets/brand/cabang-2-jakarta.webp",
      },
    }),
    prisma.branch.create({
      data: {
        code: "PML",
        name: "Peby Motor 3 Pamulang",
        address: "Jl. Dr. Setiabudi No.66, Pamulang, Tangerang Selatan",
        contact: "0812-3456-7892",
        branchType: "Cabang Motor — Servis, Spare Part & Upgrade CVT",
        openHours: "08.00 – 18.00 WIB",
        whatsappNumber: demoWa,
        monthlyTarget: 49500000,
        badgeColor: "pamulang",
        imageUrl: "/assets/brand/cabang-3-pamulang.webp",
      },
    }),
    prisma.branch.create({
      data: {
        code: "BKS",
        name: "Peby Motor 4 Bekasi",
        address: "Jl. Raya Hankam No.65c RT.002 RW.007, Jatiwarna, Kota Bekasi",
        contact: "0812-3456-7893",
        branchType: "Cabang Motor — Servis, Spare Part & Upgrade CVT",
        openHours: "08.00 – 18.00 WIB",
        whatsappNumber: demoWa,
        monthlyTarget: 49000000,
        badgeColor: "bekasi",
        imageUrl: "/assets/brand/cabang-4-bekasi.webp",
      },
    }),
  ]);

  const ownerHash = await bcrypt.hash("owner123", 10);
  const adminHash = await bcrypt.hash("admin123", 10);
  const mekHash = await bcrypt.hash("mekanik123", 10);

  const owner = await prisma.user.create({
    data: {
      employeeCode: "OWN-001",
      fullName: "Peby (Owner)",
      username: "owner.pebymotor",
      passwordHash: ownerHash,
      role: Role.OWNER,
      branchId: null,
      shiftLabel: "Akses 4 Cabang Jabodetabek",
      specialization: "Manajemen Pusat",
    },
  });

  const adminDepok = await prisma.user.create({
    data: {
      employeeCode: "ADM-DPK-01",
      fullName: "Nadia (Admin Depok)",
      username: "admin.depok",
      passwordHash: adminHash,
      role: Role.ADMIN,
      branchId: depok.id,
      shiftLabel: "Shift Pagi • 08.00 – 17.00 WIB",
    },
  });

  const adminJakarta = await prisma.user.create({
    data: {
      employeeCode: "ADM-JKT-01",
      fullName: "Raka (Admin Jakarta)",
      username: "admin.jakarta",
      passwordHash: adminHash,
      role: Role.ADMIN,
      branchId: jakarta.id,
      shiftLabel: "Shift Pagi • 08.00 – 17.00 WIB",
    },
  });

  const adminBekasi = await prisma.user.create({
    data: {
      employeeCode: "ADM-BKS-01",
      fullName: "Bagas (Admin Bekasi)",
      username: "admin.bekasi",
      passwordHash: adminHash,
      role: Role.ADMIN,
      branchId: bekasi.id,
      shiftLabel: "Shift Pagi • 08.00 – 17.00 WIB",
    },
  });

  const mekRian = await prisma.user.create({
    data: {
      employeeCode: "MEK-DPK-04",
      fullName: "Rian Saputra",
      username: "mekanik.rian",
      passwordHash: mekHash,
      role: Role.MEKANIK,
      branchId: depok.id,
      shiftLabel: "Shift Pagi • 08.00 – 17.00 WIB",
      specialization: "CVT Racing, Injeksi, Tune Up",
    },
  });

  const mekDedi = await prisma.user.create({
    data: {
      employeeCode: "MEK-DPK-02",
      fullName: "Dedi Kurniawan",
      username: "mekanik.dedi",
      passwordHash: mekHash,
      role: Role.MEKANIK,
      branchId: depok.id,
      shiftLabel: "Shift Pagi • 08.00 – 17.00 WIB",
      specialization: "Inspeksi, Rem & Suspensi",
    },
  });

  const mekIlham = await prisma.user.create({
    data: {
      employeeCode: "MEK-DPK-03",
      fullName: "Ilham Pratama",
      username: "mekanik.ilham",
      passwordHash: mekHash,
      role: Role.MEKANIK,
      branchId: depok.id,
      shiftLabel: "Shift Pagi • 08.00 – 17.00 WIB",
      specialization: "Overhaul Mesin & Bore Up",
    },
  });

  const mekBagus = await prisma.user.create({
    data: {
      employeeCode: "MEK-JKT-01",
      fullName: "Bagus P.",
      username: "mekanik.bagus",
      passwordHash: mekHash,
      role: Role.MEKANIK,
      branchId: jakarta.id,
      shiftLabel: "Shift Pagi • 08.00 – 17.00 WIB",
      specialization: "CVT & Injeksi",
    },
  });

  const mekAgus = await prisma.user.create({
    data: {
      employeeCode: "MEK-PML-01",
      fullName: "Agus M.",
      username: "mekanik.agus",
      passwordHash: mekHash,
      role: Role.MEKANIK,
      branchId: pamulang.id,
      shiftLabel: "Shift Pagi • 08.00 – 17.00 WIB",
      specialization: "Tune Up & Kelistrikan",
    },
  });

  const mekFikri = await prisma.user.create({
    data: {
      employeeCode: "MEK-BKS-01",
      fullName: "Fikri H.",
      username: "mekanik.fikri",
      passwordHash: mekHash,
      role: Role.MEKANIK,
      branchId: bekasi.id,
      shiftLabel: "Shift Pagi • 08.00 – 17.00 WIB",
      specialization: "CVT & Suspensi",
    },
  });

  await prisma.serviceCatalog.createMany({
    data: [
      {
        category: ServiceCatalogCategory.MOTOR_CVT,
        title: "Paket Upgrade & Servis CVT",
        description:
          "Pembersihan ruang CVT, pengecekan roller, kampas ganda, v-belt, dan tuning tarikan bebas gredek.",
        estimatedDuration: "Estimasi 60 Menit",
        priceLabel: "Mulai Rp 125.000",
        iconName: "cog",
        sortOrder: 1,
      },
      {
        category: ServiceCatalogCategory.MOTOR_CVT,
        title: "Tune Up & Kalibrasi Injeksi",
        description:
          "Pembersihan throttle body, injector, busi Iridium, dan diagnosa ECU untuk tarikan responsif & irit BBM.",
        estimatedDuration: "Estimasi 60 Menit",
        priceLabel: "Mulai Rp 150.000",
        iconName: "zap",
        sortOrder: 2,
      },
      {
        category: ServiceCatalogCategory.MOTOR_CVT,
        title: "Ganti Oli & Filter Original",
        description:
          "Penggantian oli mesin & gardan original (Motul, Shell, IPONE) beserta filter oli dan cek fluida lengkap.",
        estimatedDuration: "Estimasi 30 Menit",
        priceLabel: "Mulai Rp 85.000",
        iconName: "droplet",
        sortOrder: 3,
      },
      {
        category: ServiceCatalogCategory.MOTOR_CVT,
        title: "Servis Rem & Suspensi",
        description:
          "Penggantian kampas rem, minyak rem, pemasangan caliper, serta setting shockbreaker harian & touring.",
        estimatedDuration: "Estimasi 60 Menit",
        priceLabel: "Mulai Rp 120.000",
        iconName: "disc",
        sortOrder: 4,
      },
      {
        category: ServiceCatalogCategory.MOTOR_CVT,
        title: "Overhaul Mesin & Bore Up",
        description:
          "Turun mesin harian, ganti rantai keteng & water pump, hingga paket bore up rapi bergaransi bengkel.",
        estimatedDuration: "Estimasi 1–2 Hari",
        priceLabel: "Konsultasi Mekanik",
        iconName: "wrench",
        sortOrder: 5,
      },
      {
        category: ServiceCatalogCategory.MOTOR_CVT,
        title: "General Check-Up & Inspeksi",
        description:
          "Pemeriksaan menyeluruh 28 titik keamanan motor harian atau touring dengan estimasi biaya transparan.",
        estimatedDuration: "Estimasi 45 Menit",
        priceLabel: "Mulai Rp 75.000",
        iconName: "shield",
        sortOrder: 6,
      },
      {
        category: ServiceCatalogCategory.MOBIL,
        title: "Tune Up & Injeksi Mobil",
        description:
          "Pembersihan throttle body, injector, busi, dan kalibrasi ECU untuk performa mesin optimal & irit BBM.",
        estimatedDuration: "Estimasi 90 Menit",
        priceLabel: "Mulai Rp 250.000",
        iconName: "zap",
        sortOrder: 1,
      },
      {
        category: ServiceCatalogCategory.MOBIL,
        title: "Ganti Oli & Filter Berkala",
        description:
          "Penggantian oli mesin & transmisi original (Motul, Shell, Total) beserta filter oli dan cek fluida lengkap.",
        estimatedDuration: "Estimasi 45 Menit",
        priceLabel: "Mulai Rp 180.000",
        iconName: "droplet",
        sortOrder: 2,
      },
      {
        category: ServiceCatalogCategory.MOBIL,
        title: "Servis Rem & Kaki-Kaki",
        description:
          "Pengecekan kampas rem, piringan cakram, shockbreaker, tie rod, ball joint, dan spooring-balancing.",
        estimatedDuration: "Estimasi 60–120 Menit",
        priceLabel: "Mulai Rp 150.000",
        iconName: "disc",
        sortOrder: 3,
      },
      {
        category: ServiceCatalogCategory.MOBIL,
        title: "AC & Kelistrikan Mobil",
        description:
          "Flushing freon R134a, servis kompresor, cek aki, alternator, starter, serta diagnosa scanner OBD-II.",
        estimatedDuration: "Estimasi 60 Menit",
        priceLabel: "Mulai Rp 200.000",
        iconName: "cog",
        sortOrder: 4,
      },
      {
        category: ServiceCatalogCategory.MOBIL,
        title: "Overhaul & Transmisi Mobil",
        description:
          "Perbaikan mesin berat, penggantian kopling, gasket, timing belt/chain, dan perawatan transmisi matic/manual.",
        estimatedDuration: "Estimasi 1–3 Hari",
        priceLabel: "Konsultasi Mekanik",
        iconName: "wrench",
        sortOrder: 5,
      },
      {
        category: ServiceCatalogCategory.MOBIL,
        title: "General Check-Up 32 Titik",
        description:
          "Pemeriksaan menyeluruh 32 titik keamanan sebelum perjalanan jauh atau inspeksi pra-pembelian mobil.",
        estimatedDuration: "Estimasi 45 Menit",
        priceLabel: "Rp 120.000",
        iconName: "shield",
        sortOrder: 6,
      },
    ],
  });

  const partsData = [
    {
      sku: "BRT-BSI-001",
      name: "Busi BRT Super Iridium",
      brand: "BRT",
      category: "Pengapian",
      compatibility: "Yamaha NMAX, Aerox, Lexi, Honda Vario 125/150/160, PCX, Beat FI",
      description: "Busi iridium racing BRT dengan percikan api stabil di RPM tinggi dan awet untuk harian maupun touring.",
      price: 85000,
      imageUrl: "/assets/products/busi-brt.jpg",
      shopeeUrl: "https://shopee.co.id/pebymotorcentral",
      isFeatured: true,
      stocks: [3, 14, 3, 9],
    },
    {
      sku: "BRT-KOL-002",
      name: "Koil BRT Injeksi G-Super",
      brand: "BRT",
      category: "Pengapian",
      compatibility: "Universal Motor Injeksi (Honda & Yamaha Matic / Sport)",
      description: "Koil racing dengan output pengapian lebih besar dan presisi untuk akselerasi responsif.",
      price: 175000,
      imageUrl: "/assets/products/koil-brt.jpg",
      shopeeUrl: "https://shopee.co.id/pebymotorcentral",
      isFeatured: true,
      stocks: [11, 8, 6, 4],
    },
    {
      sku: "PRP-KMP-014",
      name: "Kampas Ganda PROPER Racing Line",
      brand: "PROPER",
      category: "CVT",
      compatibility: "Yamaha NMAX 155, Aerox 155, Lexi, Honda PCX 160, Vario 150/160",
      description: "Kampas ganda berbahan carbon kevlar anti selip dan efektif menghilangkan gredek pada tarikan awal CVT.",
      price: 235000,
      imageUrl: "/assets/products/kampas-proper.jpg",
      shopeeUrl: "https://shopee.co.id/pebymotorcentral",
      isFeatured: true,
      stocks: [18, 12, 9, 6],
    },
    {
      sku: "CPO-TPS-005",
      name: "Sensor TPS CPO Racing",
      brand: "CPO",
      category: "Injeksi",
      compatibility: "Honda Vario 125/150, Beat FI, Scoopy, CB150R, Yamaha NMAX/Aerox",
      description: "Sensor Throttle Position berpresisi tinggi untuk pembacaan bukaan gas instan tanpa delay.",
      price: 185000,
      imageUrl: "/assets/products/tps-cpo.jpg",
      shopeeUrl: "https://shopee.co.id/pebymotorcentral",
      isFeatured: true,
      stocks: [14, 7, 10, 8],
    },
    {
      sku: "JGB-PLY-008",
      name: "Pulley Custom Jangeby G2",
      brand: "JANGEBY",
      category: "CVT",
      compatibility: "Yamaha NMAX, Aerox 155, Honda PCX 160, Vario 160, ADV 160",
      description: "Pulley bubut derajat 13.8° dengan jalur roller landai untuk meningkatkan akselerasi dan top speed.",
      price: 465000,
      imageUrl: "/assets/products/pulley-jangeby.png",
      shopeeUrl: "https://shopee.co.id/pebymotorcentral",
      isFeatured: true,
      stocks: [7, 2, 6, 5],
    },
    {
      sku: "H4R-WTP-003",
      name: "Water Pump H4R Vario 160",
      brand: "H4R",
      category: "Mesin",
      compatibility: "Honda Vario 160, PCX 160, ADV 160, Stylo 160",
      description: "Water pump billet aluminium dengan impeller high-flow menjaga suhu mesin tetap dingin maksimal.",
      price: 320000,
      imageUrl: "/assets/products/waterpump-h4r.jpg",
      shopeeUrl: "https://shopee.co.id/pebymotorcentral",
      isFeatured: true,
      stocks: [9, 6, 7, 4],
    },
    {
      sku: "PRP-TNJ-009",
      name: "Tonjokan Keteng PROPER",
      brand: "PROPER",
      category: "Mesin",
      compatibility: "Honda Vario, Beat, PCX, Yamaha NMAX, Aerox, MX King",
      description: "Tensioner rantai keteng adjustable CNC mencegah bunyi berisik rantai mesin pada RPM tinggi.",
      price: 115000,
      imageUrl: "/assets/products/keteng-proper.jpg",
      shopeeUrl: "https://shopee.co.id/pebymotorcentral",
      isFeatured: true,
      stocks: [12, 12, 8, 9],
    },
    {
      sku: "NIU-RLR-021",
      name: "Roller Set NIU-NIU 11gr",
      brand: "NIU-NIU",
      category: "CVT",
      compatibility: "Yamaha NMAX, Aerox, Mio M3, Honda Vario 125/150/160, PCX",
      description: "Roller teflon high-grade tahan panas dan tidak mudah peyang untuk respons tarikan halus.",
      price: 95000,
      imageUrl: "/assets/products/roller-niuniu.jpg",
      shopeeUrl: "https://shopee.co.id/pebymotorcentral",
      isFeatured: true,
      stocks: [24, 19, 15, 16],
    },
    {
      sku: "NIU-BLT-019",
      name: "N-Drive Belt NIU-NIU",
      brand: "NIU-NIU",
      category: "CVT",
      compatibility: "Honda Beat, Scoopy, Vario 125/150/160, Yamaha NMAX, Aerox",
      description: "V-Belt serat EPDM kuat dan fleksibel untuk performa transmisi CVT awet hingga 25.000 km.",
      price: 120000,
      imageUrl: "/assets/shopee/podium/pod-1-belt-niuniu.webp",
      shopeeUrl: "https://shopee.co.id/pebymotorcentral",
      isFeatured: true,
      stocks: [0, 8, 7, 0],
    },
    {
      sku: "PRP-CNG-011",
      name: "Cangklong Busi PROPER 90° & 180°",
      brand: "PROPER",
      category: "Pengapian",
      compatibility: "Universal Matic & Bebek Honda/Yamaha",
      description: "Kop busi silikon anti bocor arus dan tahan air dengan hambatan rendah.",
      price: 65000,
      imageUrl: "/assets/shopee/podium/pod-2-cangklong-proper.webp",
      shopeeUrl: "https://shopee.co.id/pebymotorcentral",
      isFeatured: true,
      stocks: [16, 11, 10, 13],
    },
    {
      sku: "PRP-CLP-007",
      name: "Caliper F1 Series PROPER",
      brand: "PROPER",
      category: "Pengereman",
      compatibility: "Honda Vario, PCX, Stylo, Yamaha NMAX, Aerox, Mio",
      description: "Kaliper rem 2 piston CNC billet dengan pengereman pakem dan tampilan racing anodized.",
      price: 540000,
      imageUrl: "/assets/shopee/podium/pod-3-caliper-f1.webp",
      shopeeUrl: "https://shopee.co.id/pebymotorcentral",
      isFeatured: true,
      stocks: [6, 5, 6, 3],
    },
    {
      sku: "KWH-SLD-004",
      name: "Slider Piece Kawahara",
      brand: "KAWAHARA",
      category: "CVT",
      compatibility: "Honda Vario 125/150/160, PCX, Yamaha NMAX, Aerox",
      description: "Slide piece rumah roller presisi mengurangi suara klotok pada CVT.",
      price: 45000,
      imageUrl: "/assets/shopee/podium/pod-4-slider-kawahara.webp",
      shopeeUrl: "https://shopee.co.id/pebymotorcentral",
      isFeatured: true,
      stocks: [22, 18, 14, 15],
    },
    {
      sku: "CPO-ISC-006",
      name: "ISC Manual CPO Cool Power",
      brand: "CPO",
      category: "Injeksi",
      compatibility: "Yamaha NMAX, Aerox, Lexi, R15, Vixion",
      description: "Idle Speed Control manual CNC untuk kestabilan langsam tanpa error sensor.",
      price: 135000,
      imageUrl: "/assets/shopee/podium/pod-5-isc-cpo.webp",
      shopeeUrl: "https://shopee.co.id/pebymotorcentral",
      isFeatured: true,
      stocks: [4, 7, 8, 6],
    },
    {
      sku: "PRP-DSC-015",
      name: "Disc Brake Floating PROPER",
      brand: "PROPER",
      category: "Pengereman",
      compatibility: "Honda Vario 125/150, Beat, Scoopy, Yamaha Aerox, NMAX",
      description: "Piringan cakram floating 260mm daya lepas panas cepat dan pengereman stabil.",
      price: 295000,
      imageUrl: "/assets/shopee/podium/pod-6-disc-proper.webp",
      shopeeUrl: "https://shopee.co.id/pebymotorcentral",
      isFeatured: true,
      stocks: [8, 4, 6, 7],
    },
    {
      sku: "PRP-STB-012",
      name: "Stabilizer Volt Meter PROPER",
      brand: "PROPER",
      category: "Kelistrikan",
      compatibility: "Universal Motor 12V",
      description: "Stabilizer arus aki lengkap dengan voltmeter digital untuk menjaga kesehatan kiprok dan ECU.",
      price: 195000,
      imageUrl: "/assets/shopee/podium/pod-7-stabilizer-proper.webp",
      shopeeUrl: "https://shopee.co.id/pebymotorcentral",
      isFeatured: true,
      stocks: [10, 9, 7, 8],
    },
    {
      sku: "H4R-SHK-018",
      name: "Shockbreaker Belakang SLO-Series H4R",
      brand: "H4R",
      category: "Suspensi",
      compatibility: "Yamaha NMAX, Aerox, Honda PCX 160, ADV 160, Vario 160",
      description: "Shockbreaker tabung rebound adjustable untuk kenyamanan harian dan stabilitas tikungan.",
      price: 890000,
      imageUrl: "/assets/shopee/podium/pod-8-shock-h4r.webp",
      shopeeUrl: "https://shopee.co.id/pebymotorcentral",
      isFeatured: true,
      stocks: [4, 3, 5, 4],
    },
    {
      sku: "MTL-OLI-002",
      name: "Oli Motul Scooter LE 10W-30 0.8L",
      brand: "MOTUL",
      category: "Oli",
      compatibility: "Universal Motor Matic 4-Tak (Honda & Yamaha)",
      description: "Oli resmi Motul Low Emission khusus motor matic dengan perlindungan suhu tinggi optimal.",
      price: 95000,
      imageUrl: "/assets/shopee/releases/rel-2.webp",
      shopeeUrl: "https://shopee.co.id/pebymotorcentral",
      isFeatured: false,
      stocks: [32, 26, 20, 22],
    },
  ];

  const createdParts: Record<string, { id: string; sku: string; name: string; price: number }> = {};
  const branches = [depok, jakarta, pamulang, bekasi];

  for (const p of partsData) {
    const part = await prisma.sparePart.create({
      data: {
        sku: p.sku,
        name: p.name,
        brand: p.brand,
        category: p.category,
        compatibility: p.compatibility,
        description: p.description,
        price: p.price,
        imageUrl: p.imageUrl,
        shopeeUrl: p.shopeeUrl,
        isFeatured: p.isFeatured,
      },
    });
    createdParts[p.sku] = part;

    for (let i = 0; i < branches.length; i++) {
      await prisma.branchStock.create({
        data: {
          branchId: branches[i].id,
          sparePartId: part.id,
          qty: p.stocks[i],
          minThreshold: 5,
        },
      });
    }
  }

  await prisma.priceHistory.createMany({
    data: [
      {
        sparePartId: createdParts["PRP-KMP-014"].id,
        oldPrice: 225000,
        newPrice: 235000,
        changePercent: 4.4,
        actorId: adminDepok.id,
        branchLabel: "Nadia (Depok)",
        createdAt: new Date("2026-11-29T09:42:00+07:00"),
      },
      {
        sparePartId: createdParts["JGB-PLY-008"].id,
        oldPrice: 450000,
        newPrice: 465000,
        changePercent: 3.3,
        actorId: adminDepok.id,
        branchLabel: "Nadia (Depok)",
        createdAt: new Date("2026-11-26T14:18:00+07:00"),
      },
      {
        sparePartId: createdParts["BRT-BSI-001"].id,
        oldPrice: 90000,
        newPrice: 85000,
        changePercent: -5.5,
        actorId: adminJakarta.id,
        branchLabel: "Raka (Jakarta)",
        createdAt: new Date("2026-11-21T11:05:00+07:00"),
      },
      {
        sparePartId: createdParts["NIU-RLR-021"].id,
        oldPrice: 90000,
        newPrice: 95000,
        changePercent: 5.6,
        actorId: adminDepok.id,
        branchLabel: "Nadia (Depok)",
        createdAt: new Date("2026-11-15T16:30:00+07:00"),
      },
      {
        sparePartId: createdParts["CPO-TPS-005"].id,
        oldPrice: 175000,
        newPrice: 185000,
        changePercent: 5.7,
        actorId: adminDepok.id,
        branchLabel: "Nadia (Depok)",
        createdAt: new Date("2026-11-10T10:12:00+07:00"),
      },
      {
        sparePartId: createdParts["H4R-WTP-003"].id,
        oldPrice: 335000,
        newPrice: 320000,
        changePercent: -4.5,
        actorId: adminBekasi.id,
        branchLabel: "Bagas (Bekasi)",
        createdAt: new Date("2026-11-04T13:50:00+07:00"),
      },
    ],
  });

  const posSeeds = [
    {
      invoiceNo: "POS-DPK-0241",
      branchId: depok.id,
      cashierId: adminDepok.id,
      customerName: "Andika",
      paymentMethod: PaymentMethod.QRIS,
      createdAt: new Date("2026-11-29T14:22:00+07:00"),
      items: [
        { sku: "PRP-KMP-014", qty: 1 },
        { sku: "MTL-OLI-002", qty: 1 },
      ],
    },
    {
      invoiceNo: "POS-JKT-0198",
      branchId: jakarta.id,
      cashierId: adminJakarta.id,
      customerName: "Rama",
      paymentMethod: PaymentMethod.TUNAI,
      createdAt: new Date("2026-11-29T11:30:00+07:00"),
      items: [{ sku: "JGB-PLY-008", qty: 1 }],
    },
    {
      invoiceNo: "POS-PML-0154",
      branchId: pamulang.id,
      cashierId: owner.id,
      customerName: "Fajar",
      paymentMethod: PaymentMethod.TRANSFER,
      createdAt: new Date("2026-11-28T16:15:00+07:00"),
      items: [{ sku: "BRT-BSI-001", qty: 2 }],
    },
    {
      invoiceNo: "POS-BKS-0118",
      branchId: bekasi.id,
      cashierId: adminBekasi.id,
      customerName: "Dedi",
      paymentMethod: PaymentMethod.QRIS,
      createdAt: new Date("2026-11-28T13:40:00+07:00"),
      items: [{ sku: "H4R-SHK-018", qty: 1 }],
    },
    {
      invoiceNo: "POS-DPK-0239",
      branchId: depok.id,
      cashierId: adminDepok.id,
      customerName: "Bagas",
      paymentMethod: PaymentMethod.TUNAI,
      createdAt: new Date("2026-11-27T15:20:00+07:00"),
      items: [
        { sku: "NIU-RLR-021", qty: 1 },
        { sku: "NIU-BLT-019", qty: 1 },
      ],
    },
    {
      invoiceNo: "POS-JKT-0194",
      branchId: jakarta.id,
      cashierId: adminJakarta.id,
      customerName: "Rizky",
      paymentMethod: PaymentMethod.QRIS,
      createdAt: new Date("2026-11-27T10:10:00+07:00"),
      items: [
        { sku: "CPO-TPS-005", qty: 1 },
        { sku: "BRT-KOL-002", qty: 1 },
      ],
    },
    {
      invoiceNo: "POS-PML-0150",
      branchId: pamulang.id,
      cashierId: owner.id,
      customerName: "Hendra",
      paymentMethod: PaymentMethod.TRANSFER,
      createdAt: new Date("2026-11-26T14:05:00+07:00"),
      items: [{ sku: "PRP-CLP-007", qty: 1 }],
    },
  ];

  for (const tx of posSeeds) {
    const subtotal = tx.items.reduce(
      (sum, it) => sum + createdParts[it.sku].price * it.qty,
      0
    );
    await prisma.posTransaction.create({
      data: {
        invoiceNo: tx.invoiceNo,
        branchId: tx.branchId,
        cashierId: tx.cashierId,
        customerName: tx.customerName,
        paymentMethod: tx.paymentMethod,
        subtotal,
        discount: 0,
        grandTotal: subtotal,
        amountPaid: subtotal,
        changeAmount: 0,
        createdAt: tx.createdAt,
        items: {
          create: tx.items.map((it) => ({
            sparePartId: createdParts[it.sku].id,
            skuSnapshot: createdParts[it.sku].sku,
            nameSnapshot: createdParts[it.sku].name,
            qty: it.qty,
            unitPrice: createdParts[it.sku].price,
            lineTotal: createdParts[it.sku].price * it.qty,
          })),
        },
      },
    });
  }

  const makeCustMotor = async (
    name: string,
    phone: string,
    plateNumber: string,
    vehicleType: string
  ) => {
    const cust = await prisma.customer.create({ data: { name, phone } });
    const motor = await prisma.motor.create({
      data: { customerId: cust.id, plateNumber, vehicleType },
    });
    return { cust, motor };
  };

  const mAndika = await makeCustMotor("Andika Pratama", "081288991100", "B 4821 KXY", "Yamaha NMAX 155 Connected (2023)");
  const mTaufik = await makeCustMotor("Taufik Hidayat", "081377882211", "B 3912 EFG", "Honda Beat Deluxe");
  const mBudi = await makeCustMotor("Budi Santoso", "081266773322", "B 6188 VTR", "Honda Vario 160");
  const mRama = await makeCustMotor("Rama Putra", "081255664433", "B 4012 KLM", "Yamaha Aerox 155");
  const mSiti = await makeCustMotor("Siti R.", "081244556677", "B 3190 UZB", "Honda Vario 160");
  const mRizal = await makeCustMotor("Rizal F.", "081333445566", "B 6044 WPT", "Honda PCX 160");
  const mHendra = await makeCustMotor("Hendra", "081222334455", "B 4409 KLM", "Yamaha Aerox 155");

  await prisma.serviceOrder.create({
    data: {
      receiptNo: "PM-DPK-20261129-004",
      branchId: depok.id,
      motorId: mAndika.motor.id,
      registeredById: adminDepok.id,
      mechanicId: mekRian.id,
      complaint: "Tarikan awal bergetar (gredek) di area CVT dan perlu ganti oli mesin rutin.",
      damageNotes: "Kampas ganda aus menipis, roller flat 2 sisi, v-belt mulai retak halus.",
      status: ServiceStatus.DIKERJAKAN,
      laborFee: 60000,
      totalCost: 485000,
      enteredAt: new Date("2026-11-29T10:15:00+07:00"),
      estimatedDoneAt: "14:00 WIB",
      parts: {
        create: [
          {
            sparePartId: createdParts["PRP-KMP-014"].id,
            nameSnapshot: createdParts["PRP-KMP-014"].name,
            qty: 1,
            unitPrice: 235000,
            lineTotal: 235000,
            isAvailable: true,
          },
          {
            sparePartId: createdParts["NIU-RLR-021"].id,
            nameSnapshot: createdParts["NIU-RLR-021"].name,
            qty: 1,
            unitPrice: 95000,
            lineTotal: 95000,
            isAvailable: true,
          },
          {
            sparePartId: createdParts["MTL-OLI-002"].id,
            nameSnapshot: createdParts["MTL-OLI-002"].name,
            qty: 1,
            unitPrice: 95000,
            lineTotal: 95000,
            isAvailable: true,
          },
        ],
      },
      statusLogs: {
        create: [
          { status: ServiceStatus.ANTREAN, note: "Kendaraan terdaftar di antrean Depok 1", actorId: adminDepok.id, createdAt: new Date("2026-11-29T10:15:00+07:00") },
          { status: ServiceStatus.INSPEKSI, note: "Pengecekan ruang CVT oleh Rian Saputra", actorId: mekRian.id, createdAt: new Date("2026-11-29T10:35:00+07:00") },
          { status: ServiceStatus.DIKERJAKAN, note: "Pemasangan Kampas Ganda PROPER & Roller NIU-NIU", actorId: mekRian.id, createdAt: new Date("2026-11-29T11:00:00+07:00") },
        ],
      },
    },
  });

  await prisma.serviceOrder.create({
    data: {
      receiptNo: "PM-DPK-20260814-011",
      branchId: depok.id,
      motorId: mAndika.motor.id,
      registeredById: adminDepok.id,
      mechanicId: mekRian.id,
      complaint: "Servis berkala & bersih CVT",
      damageNotes: "Debu CVT menumpuk, oli mesin sudah gelap. Ganti oli Motul + bersih CVT.",
      status: ServiceStatus.SIAP_DIAMBIL,
      laborFee: 60000,
      totalCost: 155000,
      enteredAt: new Date("2026-08-14T09:30:00+07:00"),
      completedAt: new Date("2026-08-14T11:00:00+07:00"),
      parts: {
        create: [
          {
            sparePartId: createdParts["MTL-OLI-002"].id,
            nameSnapshot: createdParts["MTL-OLI-002"].name,
            qty: 1,
            unitPrice: 95000,
            lineTotal: 95000,
            isAvailable: true,
          },
        ],
      },
      statusLogs: {
        create: [
          { status: ServiceStatus.ANTREAN, actorId: adminDepok.id, createdAt: new Date("2026-08-14T09:30:00+07:00") },
          { status: ServiceStatus.SIAP_DIAMBIL, note: "Selesai diservis", actorId: mekRian.id, createdAt: new Date("2026-08-14T11:00:00+07:00") },
        ],
      },
    },
  });

  await prisma.serviceOrder.create({
    data: {
      receiptNo: "PM-DPK-20260502-007",
      branchId: depok.id,
      motorId: mAndika.motor.id,
      registeredById: adminDepok.id,
      mechanicId: mekDedi.id,
      complaint: "Rem belakang kurang pakem & mesin agak brebet",
      damageNotes: "Kampas rem belakang habis & elektroda busi aus. Ganti busi BRT Super Iridium.",
      status: ServiceStatus.SIAP_DIAMBIL,
      laborFee: 110000,
      totalCost: 195000,
      enteredAt: new Date("2026-05-02T13:10:00+07:00"),
      completedAt: new Date("2026-05-02T14:40:00+07:00"),
      parts: {
        create: [
          {
            sparePartId: createdParts["BRT-BSI-001"].id,
            nameSnapshot: createdParts["BRT-BSI-001"].name,
            qty: 1,
            unitPrice: 85000,
            lineTotal: 85000,
            isAvailable: true,
          },
        ],
      },
      statusLogs: {
        create: [
          { status: ServiceStatus.ANTREAN, actorId: adminDepok.id, createdAt: new Date("2026-05-02T13:10:00+07:00") },
          { status: ServiceStatus.SIAP_DIAMBIL, note: "Selesai diservis", actorId: mekDedi.id, createdAt: new Date("2026-05-02T14:40:00+07:00") },
        ],
      },
    },
  });

  await prisma.serviceOrder.create({
    data: {
      receiptNo: "PM-DPK-20261129-005",
      branchId: depok.id,
      motorId: mTaufik.motor.id,
      registeredById: adminDepok.id,
      complaint: "Ganti oli rutin & cek tarikan sedikit berat",
      damageNotes: "",
      status: ServiceStatus.ANTREAN,
      laborFee: 50000,
      totalCost: 145000,
      enteredAt: new Date("2026-11-29T11:05:00+07:00"),
      estimatedDoneAt: "13:30 WIB",
      parts: {
        create: [
          {
            sparePartId: createdParts["MTL-OLI-002"].id,
            nameSnapshot: createdParts["MTL-OLI-002"].name,
            qty: 1,
            unitPrice: 95000,
            lineTotal: 95000,
            isAvailable: true,
          },
        ],
      },
      statusLogs: {
        create: [{ status: ServiceStatus.ANTREAN, note: "Terdaftar antrean Depok 1", actorId: adminDepok.id, createdAt: new Date("2026-11-29T11:05:00+07:00") }],
      },
    },
  });

  await prisma.serviceOrder.create({
    data: {
      receiptNo: "PM-DPK-20261129-003",
      branchId: depok.id,
      motorId: mBudi.motor.id,
      registeredById: adminDepok.id,
      mechanicId: mekDedi.id,
      complaint: "Bunyi kasar di area mesin atas saat langsam",
      damageNotes: "Tonjokan keteng standar mulai lemah, disarankan ganti Tonjokan Keteng PROPER.",
      status: ServiceStatus.INSPEKSI,
      laborFee: 70000,
      totalCost: 185000,
      enteredAt: new Date("2026-11-29T09:25:00+07:00"),
      estimatedDoneAt: "12:30 WIB",
      parts: {
        create: [
          {
            sparePartId: createdParts["PRP-TNJ-009"].id,
            nameSnapshot: createdParts["PRP-TNJ-009"].name,
            qty: 1,
            unitPrice: 115000,
            lineTotal: 115000,
            isAvailable: true,
          },
        ],
      },
      statusLogs: {
        create: [
          { status: ServiceStatus.ANTREAN, actorId: adminDepok.id, createdAt: new Date("2026-11-29T09:25:00+07:00") },
          { status: ServiceStatus.INSPEKSI, actorId: mekDedi.id, createdAt: new Date("2026-11-29T09:40:00+07:00") },
        ],
      },
    },
  });

  await prisma.serviceOrder.create({
    data: {
      receiptNo: "PM-DPK-20261129-001",
      branchId: depok.id,
      motorId: mRama.motor.id,
      registeredById: adminDepok.id,
      mechanicId: mekIlham.id,
      complaint: "Upgrade pulley & roller untuk touring",
      damageNotes: "Pemasangan Pulley Custom Jangeby G2 + Roller NIU-NIU selesai & lulus test ride.",
      status: ServiceStatus.SIAP_DIAMBIL,
      laborFee: 85000,
      totalCost: 645000,
      enteredAt: new Date("2026-11-29T08:40:00+07:00"),
      completedAt: new Date("2026-11-29T10:30:00+07:00"),
      estimatedDoneAt: "10:30 WIB",
      parts: {
        create: [
          {
            sparePartId: createdParts["JGB-PLY-008"].id,
            nameSnapshot: createdParts["JGB-PLY-008"].name,
            qty: 1,
            unitPrice: 465000,
            lineTotal: 465000,
            isAvailable: true,
          },
          {
            sparePartId: createdParts["NIU-RLR-021"].id,
            nameSnapshot: createdParts["NIU-RLR-021"].name,
            qty: 1,
            unitPrice: 95000,
            lineTotal: 95000,
            isAvailable: true,
          },
        ],
      },
      statusLogs: {
        create: [
          { status: ServiceStatus.ANTREAN, actorId: adminDepok.id, createdAt: new Date("2026-11-29T08:40:00+07:00") },
          { status: ServiceStatus.DIKERJAKAN, actorId: mekIlham.id, createdAt: new Date("2026-11-29T09:00:00+07:00") },
          { status: ServiceStatus.SIAP_DIAMBIL, actorId: mekIlham.id, createdAt: new Date("2026-11-29T10:30:00+07:00") },
        ],
      },
    },
  });

  await prisma.serviceOrder.create({
    data: {
      receiptNo: "PM-JKT-20261129-019",
      branchId: jakarta.id,
      motorId: mSiti.motor.id,
      registeredById: adminJakarta.id,
      mechanicId: mekBagus.id,
      complaint: "Tune up injeksi & ganti kampas ganda",
      damageNotes: "Selesai ganti Kampas Ganda PROPER & reset ECU.",
      status: ServiceStatus.SIAP_DIAMBIL,
      laborFee: 60000,
      totalCost: 295000,
      enteredAt: new Date("2026-11-29T09:00:00+07:00"),
      completedAt: new Date("2026-11-29T12:55:00+07:00"),
      parts: {
        create: [
          {
            sparePartId: createdParts["PRP-KMP-014"].id,
            nameSnapshot: createdParts["PRP-KMP-014"].name,
            qty: 1,
            unitPrice: 235000,
            lineTotal: 235000,
            isAvailable: true,
          },
        ],
      },
      statusLogs: {
        create: [{ status: ServiceStatus.SIAP_DIAMBIL, actorId: mekBagus.id, createdAt: new Date("2026-11-29T12:55:00+07:00") }],
      },
    },
  });

  await prisma.serviceOrder.create({
    data: {
      receiptNo: "PM-PML-20261129-007",
      branchId: pamulang.id,
      motorId: mRizal.motor.id,
      registeredById: owner.id,
      mechanicId: mekAgus.id,
      complaint: "Upgrade pengereman depan F1 Series",
      damageNotes: "Pemasangan Caliper F1 Series PROPER selesai, sedang tahap Quality Check bleeding rem.",
      status: ServiceStatus.QC,
      laborFee: 75000,
      totalCost: 615000,
      enteredAt: new Date("2026-11-29T10:10:00+07:00"),
      parts: {
        create: [
          {
            sparePartId: createdParts["PRP-CLP-007"].id,
            nameSnapshot: createdParts["PRP-CLP-007"].name,
            qty: 1,
            unitPrice: 540000,
            lineTotal: 540000,
            isAvailable: true,
          },
        ],
      },
      statusLogs: {
        create: [{ status: ServiceStatus.QC, actorId: mekAgus.id, createdAt: new Date("2026-11-29T12:15:00+07:00") }],
      },
    },
  });

  await prisma.serviceOrder.create({
    data: {
      receiptNo: "PM-BKS-20261129-011",
      branchId: bekasi.id,
      motorId: mHendra.motor.id,
      registeredById: adminBekasi.id,
      mechanicId: mekFikri.id,
      complaint: "Gas agak telat di putaran bawah",
      damageNotes: "Sensor TPS terbaca tidak stabil di scanner, disarankan ganti Sensor TPS CPO.",
      status: ServiceStatus.INSPEKSI,
      laborFee: 50000,
      totalCost: 235000,
      enteredAt: new Date("2026-11-29T11:20:00+07:00"),
      parts: {
        create: [
          {
            sparePartId: createdParts["CPO-TPS-005"].id,
            nameSnapshot: createdParts["CPO-TPS-005"].name,
            qty: 1,
            unitPrice: 185000,
            lineTotal: 185000,
            isAvailable: true,
          },
        ],
      },
      statusLogs: {
        create: [{ status: ServiceStatus.INSPEKSI, actorId: mekFikri.id, createdAt: new Date("2026-11-29T11:35:00+07:00") }],
      },
    },
  });

  await prisma.stockMovement.createMany({
    data: [
      {
        branchId: depok.id,
        sparePartId: createdParts["PRP-KMP-014"].id,
        type: StockMovementType.POS_SALE,
        delta: -1,
        qtyBefore: 19,
        qtyAfter: 18,
        referenceCode: "POS-DPK-0241",
        note: "Penjualan Kasir POS Depok",
        actorId: adminDepok.id,
      },
      {
        branchId: bekasi.id,
        sparePartId: createdParts["H4R-SHK-018"].id,
        type: StockMovementType.POS_SALE,
        delta: -1,
        qtyBefore: 5,
        qtyAfter: 4,
        referenceCode: "POS-BKS-0118",
        note: "Penjualan Kasir POS Bekasi",
        actorId: adminBekasi.id,
      },
    ],
  });

  console.log("Seed completed successfully! (4 branches, 10 users, 12 services, 17 spare parts, 7 POS, 9 service orders)");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
