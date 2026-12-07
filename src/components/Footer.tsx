import React from 'react';
import { Shield, ArrowUp } from 'lucide-react';
import { TKLogo } from './TKLogo';
import { CompanyInfo } from '../types';
import { DEFAULT_COMPANY_INFO } from '../services/companyService';

interface FooterProps {
  companyInfo?: CompanyInfo;
  onNavigate: (sectionId: string) => void;
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  companyInfo = DEFAULT_COMPANY_INFO,
  onNavigate,
  onOpenAdmin,
}) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#07080B] text-gray-400 text-xs border-t border-white/10 pt-16 pb-[calc(3rem+env(safe-area-inset-bottom,0px))]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Footer Layout */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          {/* Logo & Corporate Manifesto */}
          <div className="md:col-span-5 space-y-4">
            <TKLogo
              className="h-8 w-9"
              variant="dark"
              showText={true}
            />

            <p className="text-xs text-gray-400 max-w-sm leading-relaxed font-light">
              {companyInfo.sloganEn || 'YOUR NEXT SCENE. STARTS HERE.'} <br />
              {companyInfo.sloganKo || '새로운 얼굴을 발견하고, 배우의 다음 장면을 만들어가는 프리미엄 액터스 매니지먼트.'}
            </p>

            <div className="text-[11px] font-mono text-gray-400 pt-2">
              CASTING &amp; 섭외 담당 : {companyInfo.email || 'taz0206@naver.com'}
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3 space-y-2">
            <h4 className="text-xs font-mono text-white uppercase tracking-widest font-bold mb-3">
              MENU
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a
                  href="/about"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('about');
                  }}
                  className="hover:text-white transition-colors cursor-pointer block py-0.5"
                >
                  ABOUT TK
                </a>
              </li>
              <li>
                <a
                  href="/artists"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('artists');
                  }}
                  className="hover:text-white transition-colors cursor-pointer block py-0.5"
                >
                  ARTISTS (소속 배우)
                </a>
              </li>
              <li>
                <a
                  href="/news"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('news');
                  }}
                  className="hover:text-white transition-colors cursor-pointer block py-0.5"
                >
                  NEWS (보도자료)
                </a>
              </li>
              <li>
                <a
                  href="/audition"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('audition');
                  }}
                  className="hover:text-white transition-colors cursor-pointer block py-0.5"
                >
                  AUDITION (신인 오디션)
                </a>
              </li>
              <li>
                <a
                  href="/contact"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('contact');
                  }}
                  className="hover:text-white transition-colors cursor-pointer block py-0.5"
                >
                  CONTACT (캐스팅 문의)
                </a>
              </li>
            </ul>
            <div className="pt-2 border-t border-white/5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-gray-500">
              <a
                href="/management"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('management');
                }}
                className="hover:text-gray-300 transition-colors"
              >
                배우 매니지먼트
              </a>
              <span>·</span>
              <a
                href="/actor-agency"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('actor-agency');
                }}
                className="hover:text-gray-300 transition-colors"
              >
                배우 소속사
              </a>
              <span>·</span>
              <a
                href="/actor-management-company"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('actor-management-company');
                }}
                className="hover:text-gray-300 transition-colors"
              >
                배우 기획사
              </a>
            </div>
          </div>

          {/* Corporate Legal Info */}
          <div className="md:col-span-4 space-y-1.5 text-[11px] text-gray-400">
            <h4 className="text-xs font-mono text-white uppercase tracking-widest font-bold mb-3">
              COMPANY INFORMATION
            </h4>
            <div className="text-white font-bold font-display text-xs">
              {companyInfo.companyName || '㈜TK Company (티케이컴퍼니)'}
            </div>
            <div>대표이사 : {companyInfo.ceo || '조태경'}</div>
            <div>사업자등록번호 : {companyInfo.businessNumber || '291-88-03353'}</div>
            <div>대중문화예술기획업 등록번호 : {companyInfo.entertainmentRegistration || '제24109-2026-000067호'}</div>

            {/* Legal Links */}
            <div className="pt-2.5 flex items-center space-x-2 text-xs font-medium">
              <a
                href="/terms"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('terms');
                }}
                className="text-gray-300 hover:text-white underline underline-offset-4 transition-colors"
              >
                이용약관
              </a>
              <span className="text-gray-600">|</span>
              <a
                href="/privacy"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('privacy');
                }}
                className="text-gray-300 hover:text-white underline underline-offset-4 transition-colors"
              >
                개인정보처리방침
              </a>
              <span className="text-gray-600">|</span>
              <a
                href="/contact"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('contact');
                }}
                className="text-gray-300 hover:text-white underline underline-offset-4 transition-colors"
              >
                문의
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-gray-400">
          <div>
            {companyInfo.copyright || '© TK MANAGEMENT. All rights reserved.'}
          </div>

          <div className="flex items-center space-x-6">
            <button
              onClick={onOpenAdmin}
              className="flex items-center space-x-1.5 text-gray-400 hover:text-sky-400 transition-colors"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>관리자 시스템 (Admin Portal)</span>
            </button>

            <button
              onClick={scrollToTop}
              className="flex items-center space-x-1 hover:text-white transition-colors"
            >
              <span>TOP</span>
              <ArrowUp className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
