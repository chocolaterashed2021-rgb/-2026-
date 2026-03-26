import React, { useState } from 'react';
import { FileText, Download, Eye, X, ChevronRight, ChevronLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const DOCUMENTS = [
  {
    id: 'notice-04-2026',
    title: 'Customs Notice No. (04/2026)',
    titleAr: 'إعلان جمركي رقم (2026/04)',
    description: 'Activation of the Green Corridor between the Emirate of Dubai and the Sultanate of Oman for Diverted Shipments via Land Routes',
    descriptionAr: 'بشأن تفعيل الممر الأخضر بين إمارة دبي وبين موانئ سلطنة عُمان للشحنات المحولة عبر المسارات البرية',
    date: '14/03/2026',
    content: `Scope of Temporary Facilitation

A green corridor as a temporary makeshift arrangement is hereby introduced which shall be active between the Emirate of Dubai and the Sultanate of Oman for all types of goods, except for those goods listed in the Annex attached to this Notice for the following shipments/cargo movements:

a) Containers destined for Jebel Ali Port from the Rest of the World which have been diverted to Omani Ports due to current exigent circumstances, and which shall be transported directly to Jebel Ali Port by bonded trucks with sealed containers undergoing expedited Omani customs procedures.

b) Airport to Airport Bonded Road Feeder Service Connecting Oman Airports to Dubai Airports. Air cargo shipments destined for Dubai Airports from the Rest of the World which have been diverted to Omani airports due to current exigent circumstances, and which shall be transported directly to Dubai Airports by bonded trucks (with air cargo /ULDs/Loose) undergoing expedited Omani customs procedures.

c) Import shipments/cargo from Rest of the World to Dubai transported by road from Oman to Dubai mainland.`,
    contentAr: `نطاق التسهيل المؤقت

يُستحدث بموجب هذا الإعلان ممر أخضر كتنظيم مؤقت بين إمارة دبي وسلطنة عُمان، ويطبق على جميع أنواع البضائع، باستثناء البضائع المدرجة في الملحق المرفق بهذا الإعلان، وذلك لعمليات نقل البضائع/الشحنات التالية:

أ) الحاويات المتجهة إلى ميناء جبل علي القادمة من بقية دول العالم، والتي تم تحويل مسارها إلى الموانئ العُمانية في ظل الظروف الاستثنائية الحالية، على أن يتم نقلها مباشرةً إلى ميناء جبل علي بواسطة شاحنات مرصصة (bonded) محملة بالبضائع بعد استكمال الإجراءات الجمركية الميسرة لدى جمارك عمان.

ب) الشحنات الجوية المتجهة إلى مطارات دبي القادمة من بقية دول العالم، والتي تم تحويل مسارها إلى المطارات العُمانية نظراً للظروف الاستثنائية الحالية، على أن يتم نقلها مباشرةً إلى مطارات دبي بواسطة شاحنات مرصصة (bonded) محملة بالشحنات الجوية (سواء داخل وحدات ULD أو كبضائع سائبة Loose Cargo) بعد استكمال الإجراءات الجمركية الميسرة لدى جمارك عمان.

ج) البضائع/الشحنات المستوردة من بقية دول العالم إلى امارة دبي، والتي يتم نقلها براً من سلطنة عُمان إلى السوق المحلي في دبي.`
  },
  {
    id: 'notice-03-2026',
    title: 'Customs Notice No. (03/2026)',
    titleAr: 'إعلان جمركي رقم (2026/03)',
    description: 'Concerning the temporary customs facilitation for cargo destined to Jebel Ali Port and Free Zones in the emirate of Dubai through the Ports of Khorfakkan and Fujairah',
    descriptionAr: 'بشأن التسهيل الجمركي المؤقت للبضائع الواردة إلى ميناء جبل علي والمناطق الحرة في إمارة دبي عبر ميناء خورفكان وميناء الفجيرة',
    date: '08/03/2026',
    content: `Temporary Facilitation

Dubai Customs has decided to introduce a temporary facilitation for cargo destined to Jebel Ali Port and Free Zones in the emirate of Dubai through the ports Khorfakkan and Fujairah, where containers may be transported by road directly to Jebel Ali Port and Free Zones in the emirate of Dubai without undergoing regular customs clearance procedures.

Operational Procedures

For the implementation of the measure referred to in Article (1), the following shall be followed:

1. Containers discharged at the port of arrival shall be loaded onto trucks for direct transportation by road to Jebel Ali Port and Free Zones in the emirate of Dubai under secure bonded movement.
2. Upon arrival at Jebel Ali Port and Free Zones in the emirate of Dubai, containers shall be received within the designated yard areas until completion of the currently applicable customs procedures.`,
    contentAr: `التسهيل المؤقت

قررت جمارك دبي تطبيق تسهيل مؤقت للبضائع الواردة إلى ميناء جبل علي والمناطق الحرة في إمارة دبي عبر ميناء خورفكان وميناء الفجيرة، بحيث يمكن نقل الحاويات عن طريق البر مباشرة إلى ميناء جبل علي والمناطق الحرة في إمارة دبي فور وصولها إلى ميناء خورفكان وميناء الفجيرة دون الحاجة لإجراءات التخليص الجمركي الاعتيادية عليها.

الإجراءات التشغيلية

لتنفيذ الإجراء المشار إليه في المادة (1)، يُعمل بما يلي:

1. عند نزول الحاويات في ميناء الوصول، يتم تحميلها على الشاحنات لنقلها مباشرةً عن طريق البر إلى ميناء جبل علي والمناطق الحرة في إمارة دبي تحت وضع عبور جمركي بالضمان.
2. عند وصول الحاويات إلى ميناء جبل علي والمناطق الحرة في إمارة دبي، يتم استلامها في الساحات المخصصة إلى حين استكمال الإجراءات الجمركية المعمول بها حالياً.`
  }
];

export default function CustomsDocuments({ lang }: { lang: 'en' | 'ar' }) {
  const [selectedDoc, setSelectedDoc] = useState<typeof DOCUMENTS[0] | null>(null);

  return (
    <div className="w-full h-full bg-[#0a0a0a] text-white p-6 overflow-y-auto" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
            <FileText className="text-blue-400" size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold">{lang === 'ar' ? 'التعاميم والملفات الجمركية' : 'Customs Notices & Documents'}</h1>
            <p className="text-gray-400">{lang === 'ar' ? 'تحديات الجمارك ونقل الشحنات بين المراكز الجمركية' : 'Customs challenges and shipment transfers between centers'}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {DOCUMENTS.map((doc) => (
            <div 
              key={doc.id}
              className="bg-[#141414] border border-white/10 rounded-2xl p-6 hover:bg-[#1a1a1a] transition-colors cursor-pointer group"
              onClick={() => setSelectedDoc(doc)}
            >
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400">
                  <FileText size={20} />
                </div>
                <span className="text-xs font-medium px-2 py-1 rounded-full bg-white/5 text-gray-400">
                  {doc.date}
                </span>
              </div>
              
              <h3 className="text-lg font-bold mb-2 group-hover:text-blue-400 transition-colors">
                {lang === 'ar' ? doc.titleAr : doc.title}
              </h3>
              
              <p className="text-sm text-gray-400 line-clamp-3 mb-6">
                {lang === 'ar' ? doc.descriptionAr : doc.description}
              </p>

              <div className="flex items-center gap-4 text-sm font-medium text-gray-300">
                <button className="flex items-center gap-2 hover:text-white transition-colors">
                  <Eye size={16} />
                  {lang === 'ar' ? 'عرض التفاصيل' : 'View Details'}
                </button>
                <button className="flex items-center gap-2 hover:text-white transition-colors">
                  <Download size={16} />
                  {lang === 'ar' ? 'تحميل PDF' : 'Download PDF'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Document Viewer Modal */}
      <AnimatePresence>
        {selectedDoc && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm"
            onClick={() => setSelectedDoc(null)}
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-[#141414] border border-white/10 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-white/10 bg-[#1a1a1a]">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                    <FileText className="text-blue-400" size={24} />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">{lang === 'ar' ? selectedDoc.titleAr : selectedDoc.title}</h2>
                    <p className="text-sm text-gray-400">{selectedDoc.date}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedDoc(null)}
                  className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto p-6 sm:p-8">
                <div className="max-w-3xl mx-auto">
                  <h3 className="text-2xl font-bold mb-6 text-center leading-relaxed">
                    {lang === 'ar' ? selectedDoc.descriptionAr : selectedDoc.description}
                  </h3>
                  
                  <div className="prose prose-invert max-w-none">
                    <div className="whitespace-pre-wrap text-gray-300 leading-relaxed text-lg">
                      {lang === 'ar' ? selectedDoc.contentAr : selectedDoc.content}
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="p-6 border-t border-white/10 bg-[#1a1a1a] flex justify-end gap-4">
                <button 
                  onClick={() => setSelectedDoc(null)}
                  className="px-6 py-2 rounded-lg font-medium text-gray-300 hover:text-white hover:bg-white/5 transition-colors"
                >
                  {lang === 'ar' ? 'إغلاق' : 'Close'}
                </button>
                <button className="px-6 py-2 rounded-lg font-medium bg-blue-600 hover:bg-blue-500 text-white flex items-center gap-2 transition-colors">
                  <Download size={18} />
                  {lang === 'ar' ? 'تحميل الملف' : 'Download File'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
