import React, { useState } from 'react';
import { 
  FileUp, 
  FileText, 
  Settings, 
  Sparkles, 
  ShieldCheck, 
  Zap, 
  Layout, 
  AlertCircle,
  Key
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { convertPdfToWord } from './lib/converter';

const App: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const startConversion = async () => {
    if (!selectedFile) return;
    setIsProcessing(true);
    setProgress(0);
    
    try {
      const blob = await convertPdfToWord(
        selectedFile, 
        { 
          ocrLanguage: 'vie', 
          aiFormulaFix: true, 
          keepImages: true,
          apiKey: apiKey || undefined 
        },
        (p) => setProgress(p)
      );

      // Create download link
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = selectedFile.name.replace('.pdf', '.docx');
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      alert('Chuyển đổi thành công! File đang được tải xuống.');
    } catch (err) {
      console.error(err);
      alert('Chuyển đổi thất bại. Vui lòng thử lại.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen gradient-bg flex flex-col font-sans">
      {/* Header */}
      <header className="glass sticky top-0 z-50 px-6 py-4 flex justify-between items-center bg-white/80">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-teal-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-teal-500/20">
            <FileText size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-teal-600 to-emerald-600">
              PDF sang Word AI
            </h1>
            <p className="text-xs text-slate-500 font-medium tracking-tight">phát triển bởi Antigravity</p>
          </div>
        </div>
        
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full transition-all text-sm font-medium border border-slate-200"
        >
          <Key size={16} className="text-teal-500" />
          <span>Cấu hình Gemini API</span>
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl mx-auto w-full px-6 py-12 flex flex-col gap-12">
        
        {/* Hero / Features Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <FeatureCard 
            icon={<Zap className="text-amber-500" />}
            title="Trích xuất nhanh"
            description="Trích xuất văn bản trực tiếp trên trình duyệt, không cần tải lên server."
            delay={0.1}
          />
          <FeatureCard 
            icon={<Sparkles className="text-teal-500" />}
            title="Hỗ trợ Công thức Toán"
            description="Sử dụng Gemini AI để sửa lỗi công thức toán học, xuất sang Word hoàn hảo."
            delay={0.2}
          />
          <FeatureCard 
            icon={<ShieldCheck className="text-emerald-500" />}
            title="Bảo mật tuyệt đối"
            description="Mọi quy trình xử lý diễn ra tại máy của bạn. Dữ liệu luôn an toàn."
            delay={0.3}
          />
        </div>

        {/* Upload Container */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-3xl p-8 md:p-12 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
            <FileUp size={120} />
          </div>

          <div className="flex flex-col items-center gap-6 text-center">
            <div className={`w-24 h-24 rounded-3xl flex items-center justify-center transition-all duration-500 ${selectedFile ? 'bg-teal-500 text-white rotate-12 scale-110 shadow-xl shadow-teal-500/30' : 'bg-teal-50 text-teal-600 border-2 border-dashed border-teal-200'}`}>
              <FileUp size={40} className={isProcessing ? 'animate-bounce' : ''} />
            </div>

            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-slate-800">
                {selectedFile ? selectedFile.name : 'Tải lên file PDF của bạn'}
              </h2>
              <p className="text-slate-500 mt-2 max-w-sm mx-auto">
                {selectedFile 
                  ? `Dung lượng: ${(selectedFile.size / 1024 / 1024).toFixed(2)} MB` 
                  : 'Kéo thả file vào đây hoặc click để chọn. Hỗ trợ file tối đa 50MB.'}
              </p>
            </div>

            {isProcessing && (
              <div className="w-full max-w-md bg-slate-100 h-2 rounded-full mt-4 overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  className="h-full bg-teal-500"
                />
              </div>
            )}

            <div className="flex gap-4">
              <label className="relative cursor-pointer group">
                <input 
                  type="file" 
                  accept=".pdf" 
                  className="hidden" 
                  onChange={handleFileChange}
                />
                <div className="px-8 py-3 bg-white hover:bg-slate-50 text-teal-600 rounded-full font-semibold border-2 border-teal-200 transition-all flex items-center gap-2 group-active:scale-95 shadow-sm">
                  {selectedFile ? 'Đổi File khác' : 'Chọn File PDF'}
                </div>
              </label>

              {selectedFile && (
                <button 
                  onClick={startConversion}
                  disabled={isProcessing}
                  className="px-8 py-3 bg-teal-600 hover:bg-teal-700 text-white rounded-full font-semibold transition-all flex items-center gap-2 group active:scale-95 shadow-lg shadow-teal-600/20 disabled:opacity-50"
                >
                  {isProcessing ? 'Đang xử lý...' : 'Chuyển sang Word'}
                  {!isProcessing && <Zap size={18} />}
                </button>
              )}
            </div>
          </div>

          {/* Settings Grid */}
          <div className="mt-12 pt-8 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <SettingToggle 
              label="Ngôn ngữ OCR" 
              icon={<Layout size={16} />}
              control={
                <select className="bg-slate-50 border-none text-sm font-medium text-slate-600 focus:ring-0 cursor-pointer">
                  <option>Tiếng Việt</option>
                  <option>English</option>
                </select>
              }
            />
            <SettingToggle 
              label="Sửa Công thức AI" 
              icon={<Sparkles size={16} />}
              active={true}
            />
            <SettingToggle 
              label="Giữ lại Hình ảnh" 
              icon={<AlertCircle size={16} />}
              active={true}
            />
            <SettingToggle 
              label="Chế độ Hàng loạt" 
              icon={<Settings size={16} />}
              active={false}
            />
          </div>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="px-6 py-8 text-center text-slate-400 text-sm">
        <p className="flex items-center justify-center gap-1">
          <ShieldCheck size={14} className="text-teal-500" />
          Quy trình xử lý PDF cục bộ An toàn & Riêng tư
        </p>
        <p className="mt-2 font-medium">Hệ thống sử dụng PDF.js · Tesseract.js · Gemini AI · docx</p>
      </footer>

      {/* API Key Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="glass max-w-md w-full rounded-3xl p-8 relative z-10"
            >
              <div className="flex flex-col items-center gap-6">
                <div className="w-16 h-16 bg-amber-50 text-amber-500 rounded-2xl flex items-center justify-center">
                  <Key size={32} />
                </div>
                <div className="text-center">
                  <h3 className="text-xl font-bold text-slate-800">Cấu hình Gemini API Key</h3>
                  <p className="text-slate-500 text-sm mt-2">
                    Kích hoạt tính năng sửa lỗi công thức toán học bằng cách cung cấp API key từ Google Gemini. 
                    Key được lưu cục bộ trong phiên trình duyệt của bạn.
                  </p>
                </div>
                <input 
                  type="password"
                  placeholder="Nhập API Key tại đây..."
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  className="w-full px-5 py-3 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-teal-500 outline-none transition-all"
                />
                <div className="flex gap-3 w-full">
                  <button 
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 py-3 text-slate-500 font-semibold rounded-2xl hover:bg-slate-50 transition-all"
                  >
                    Hủy
                  </button>
                  <button 
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 py-3 bg-teal-600 text-white font-semibold rounded-2xl shadow-lg shadow-teal-600/20 hover:bg-teal-700 transition-all"
                  >
                    Lưu cấu hình
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Sub-components
const FeatureCard = ({ icon, title, description, delay }: any) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="glass p-6 rounded-3xl flex flex-col gap-3 hover:shadow-2xl hover:shadow-teal-500/5 transition-all border-none bg-white/50"
  >
    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm">
      {icon}
    </div>
    <h3 className="font-bold text-slate-800">{title}</h3>
    <p className="text-sm text-slate-500 leading-relaxed">{description}</p>
  </motion.div>
);

const SettingToggle = ({ label, icon, active, control }: any) => (
  <div className="flex flex-col gap-2">
    <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
      {icon}
      {label}
    </div>
    {control ? control : (
      <button className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${active ? 'bg-teal-50 text-teal-700' : 'bg-slate-50 text-slate-400'}`}>
        <span>{active ? 'Đã bật' : 'Chưa bật'}</span>
        <div className={`w-8 h-4 rounded-full relative transition-all ${active ? 'bg-teal-500' : 'bg-slate-200'}`}>
          <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${active ? 'right-0.5' : 'left-0.5'}`} />
        </div>
      </button>
    )}
  </div>
);

export default App;
