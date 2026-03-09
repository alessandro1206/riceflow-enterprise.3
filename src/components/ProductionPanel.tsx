import React, { useState, useEffect } from 'react';
import { Scale, Printer, Truck, User, Save, History } from 'lucide-react';

export const ProductionPanel = ({ state, onMillingSubmit }: any) => {
  const [activeTab, setActiveTab] = useState('timbangan');
  const [ticket, setTicket] = useState({
    nopol: '',
    driver: '',
    material: 'GKG',
    gross: 0,
    tare: 0,
    netto: 0,
  });

  // --- INTEGRATED SCALE LISTENER ---
  useEffect(() => {
    // Listens for 'scale-data' events from the Electron wrapper
    if (window.electron) {
      window.electron.on('scale-data', (weight: string) => {
        setTicket((prev) => ({ ...prev, gross: Number(weight) }));
      });
    }
  }, []);

  // Automatic Netto Calculation
  useEffect(() => {
    setTicket((prev) => ({ ...prev, netto: prev.gross - prev.tare }));
  }, [ticket.gross, ticket.tare]);

  const handlePrint = () => {
    window.print();
  };

  const handleSaveTicket = async () => {
    if (!ticket.nopol || ticket.netto <= 0) return alert('Data tidak lengkap!');

    const response = await fetch(
      'https://sabrent.pythonanywhere.com/api/scale/ticket',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ticket),
      }
    );

    if (response.ok) {
      alert('Tiket Berhasil Disimpan!');
      setTicket({
        nopol: '',
        driver: '',
        material: 'GKG',
        gross: 0,
        tare: 0,
        netto: 0,
      });
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex bg-white p-2 rounded-2xl border shadow-sm w-fit no-print">
        {['timbangan', 'giling', 'stok'].map((t) => (
          <button
            key={t}
            onClick={() => setActiveTab(t)}
            className={`px-6 py-2 rounded-xl text-sm font-black transition-all ${
              activeTab === t
                ? 'bg-emerald-600 text-white shadow-lg'
                : 'text-slate-400 hover:bg-slate-50'
            }`}
          >
            {t.toUpperCase()}
          </button>
        ))}
      </header>

      {activeTab === 'timbangan' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in">
          <div className="lg:col-span-2 bg-white p-8 rounded-3xl border shadow-sm space-y-6 no-print">
            <h3 className="text-xl font-black text-slate-800 flex items-center">
              <Scale className="mr-2 text-emerald-500" /> Input Timbangan Masuk
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-1">
                <label className="text-[10px] font-black text-slate-400 uppercase ml-1">
                  Nomor Polisi (Nopol)
                </label>
                <div className="relative">
                  <Truck className="absolute left-4 top-4 w-5 h-5 text-slate-300" />
                  <input
                    className="w-full p-4 pl-12 bg-slate-50 border rounded-2xl font-black text-lg uppercase"
                    value={ticket.nopol}
                    onChange={(e) =>
                      setTicket({
                        ...ticket,
                        nopol: e.target.value.toUpperCase(),
                      })
                    }
                    placeholder="L 1234 AB"
                  />
                </div>
              </div>
              <div className="col-span-1">
                <label className="text-[10px] font-black text-slate-400 uppercase ml-1">
                  Nama Sopir
                </label>
                <div className="relative">
                  <User className="absolute left-4 top-4 w-5 h-5 text-slate-300" />
                  <input
                    className="w-full p-4 pl-12 bg-slate-50 border rounded-2xl font-bold"
                    value={ticket.driver}
                    onChange={(e) =>
                      setTicket({ ...ticket, driver: e.target.value })
                    }
                    placeholder="Nama Sopir"
                  />
                </div>
              </div>

              <div className="bg-blue-50 p-6 rounded-3xl border border-blue-100">
                <label className="text-[10px] font-black text-blue-600 uppercase">
                  Berat Gross (kg)
                </label>
                <input
                  type="number"
                  className="w-full bg-transparent text-4xl font-black text-blue-900 outline-none"
                  value={ticket.gross || ''}
                  onChange={(e) =>
                    setTicket({ ...ticket, gross: Number(e.target.value) })
                  }
                />
              </div>

              <div className="bg-slate-50 p-6 rounded-3xl border">
                <label className="text-[10px] font-black text-slate-400 uppercase">
                  Berat Tare (kg)
                </label>
                <input
                  type="number"
                  className="w-full bg-transparent text-4xl font-black text-slate-600 outline-none"
                  value={ticket.tare || ''}
                  onChange={(e) =>
                    setTicket({ ...ticket, tare: Number(e.target.value) })
                  }
                />
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <button
                onClick={handleSaveTicket}
                className="flex-1 bg-slate-900 text-white py-5 rounded-2xl font-black text-lg flex justify-center items-center hover:bg-emerald-900"
              >
                <Save className="mr-2" /> SIMPAN DATA
              </button>
              <button
                onClick={handlePrint}
                className="px-8 bg-white border-2 border-slate-900 text-slate-900 py-5 rounded-2xl font-black text-lg flex justify-center items-center hover:bg-slate-50"
              >
                <Printer className="mr-2" /> CETAK
              </button>
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl border shadow-lg border-emerald-100 print:shadow-none print:border-none print:fixed print:inset-0 print:z-[100] print:bg-white">
            <div className="text-center border-b-2 border-dashed pb-4 mb-4">
              <h2 className="font-black text-xl text-emerald-800">
                PP BUMI MAS
              </h2>
              <p className="text-[10px] font-bold text-slate-500 uppercase">
                Jembatan Timbang Digital - Surabaya
              </p>
            </div>
            <div className="space-y-4 py-4 border-b-2 border-dashed">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400 font-bold">NOPOL:</span>
                <span className="font-black">{ticket.nopol || '-'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400 font-bold">SOPIR:</span>
                <span className="font-black">{ticket.driver || '-'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400 font-bold">TANGGAL:</span>
                <span className="font-black">
                  {new Date().toLocaleDateString('id-ID')}
                </span>
              </div>
            </div>
            <div className="py-6 space-y-2">
              <div className="flex justify-between text-sm">
                <span>GROSS</span>
                <span className="font-bold">
                  {ticket.gross.toLocaleString()} kg
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span>TARE</span>
                <span className="font-bold">
                  {ticket.tare.toLocaleString()} kg
                </span>
              </div>
              <div className="flex justify-between text-xl font-black pt-4 border-t">
                <span>NETTO</span>
                <span className="text-emerald-600">
                  {ticket.netto.toLocaleString()} kg
                </span>
              </div>
            </div>
            <div className="mt-10 text-center">
              <div className="h-20 w-32 border-b border-slate-300 mx-auto"></div>
              <p className="text-[10px] font-bold text-slate-400 uppercase mt-2">
                Tanda Tangan Sopir
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
