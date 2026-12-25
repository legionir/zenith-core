import { ZenApp } from './zen-app';
import { ZenPage } from './zen-page';
import { ZenGrid, ZenRow, ZenCol } from './zen-grid';
import { ZenStack } from './zen-stack';
import { ZenMasonry } from './zen-masonry';
import { ZenDivider } from './zen-divider';
import { ZenSpacer } from './zen-spacer';
import { ZenScrollArea } from './zen-scroll-area';
import { ZenButton } from './zen-button';
import { ZenCard } from './zen-card';
import { ZenStatCard } from './zen-stat-card';
import { ZenAvatar } from './zen-avatar';
import { ZenBadge } from './zen-badge';
import { ZenChip } from './zen-chip';
import { ZenTimeline, ZenTimelineItem } from './zen-timeline';
import { ZenAccordion, ZenAccordionItem } from './zen-accordion';
import { ZenJsonViewer } from './zen-json-viewer';
import { ZenDiffViewer } from './zen-diff-viewer';
import { ZenQrCode } from './zen-qr-code';
import { ZenBarcode } from './zen-barcode';
import { ZenInput } from './zen-input';
import { ZenForm } from './zen-form';
import { ZenNavbar } from './zen-navbar';
import { ZenBottomNav, ZenBottomNavItem } from './zen-bottom-nav';
import { ZenTabs, ZenTab, ZenTabPanel } from './zen-tabs';
import { ZenSidebar } from './zen-sidebar';
import { ZenBreadcrumbs, ZenBreadcrumbItem } from './zen-breadcrumbs';
import { ZenStepperNav, ZenStep } from './zen-stepper-nav';
import { ZenCommandPalette, ZenCommandItem } from './zen-command-palette';
import { ZenFab, ZenFabItem } from './zen-fab';
import { ZenOtpInput } from './zen-otp-input';
import { ZenPinInput } from './zen-pin-input';
import { ZenCurrencyInput } from './zen-currency-input';
import { ZenPhoneInput } from './zen-phone-input';
import { ZenIbanInput } from './zen-iban-input';
import { ZenSmartSelect } from './zen-smart-select';
import { ZenCombobox } from './zen-combobox';
import { ZenTagInput } from './zen-tag-input';
import { ZenDatePicker } from './zen-date-picker';
import { ZenSignaturePad } from './zen-signature-pad';
import { ZenImageCrop } from './zen-image-crop';
import { ZenVoiceInput } from './zen-voice-input';
import { ZenCodeEditor } from './zen-code-editor';
import { ZenRichTextEditor } from './zen-rich-text-editor';
import { ZenCaptcha } from './zen-captcha';
import { ZenList, ZenListItem } from './zen-list';
import { ZenSwipeout } from './zen-swipeout';
import { ZenVirtualList } from './zen-virtual-list';
import { ZenInfiniteScroll } from './zen-infinite-scroll';
import { ZenDataTable } from './zen-data-table';
import { ZenTreeview, ZenTreeItem } from './zen-treeview';
import { ZenKanban } from './zen-kanban';
import { ZenDialog, UIManager } from './zen-dialog';
import { ZenSheet } from './zen-sheet';
import { ZenPopup } from './zen-popup';
import { ZenToast, ToastManager } from './zen-toast';
import { ZenTooltip } from './zen-tooltip';
import { ZenPopover } from './zen-popover';
import { ZenNotification, NotificationManager } from './zen-notification';
import { ZenLazyImg } from './zen-lazy-img';
import { ZenSwiper, ZenSwiperItem } from './zen-swiper';
import { ZenImageGallery } from './zen-image-gallery';
import { ZenVideoPlayer } from './zen-video-player';
import { ZenAudioPlayer } from './zen-audio-player';
import { ZenPdfViewer } from './zen-pdf-viewer';
import { ZenMapView } from './zen-map-view';
import { ZenBarcodeScanner } from './zen-barcode-scanner';
import { ZenChart } from './zen-chart';
import { ZenSparkline } from './zen-sparkline';
import { ZenGauge } from './zen-gauge';
import { ZenHeatmap } from './zen-heatmap';
import { ZenErrorBoundaryElement } from './zen-error-boundary';
import { ZenPageState } from './zen-page-state';
import { ZenFormFactoryElement } from '../dx/zen-form-factory';
import { ZenMention } from './zen-mention';
import { ZenNumberInput } from './zen-number-input';
import { ZenMarkdownEditor, renderSafeMarkdown } from './zen-markdown-editor';
import { ZenFormulaInput, evaluateFormula } from './zen-formula-input';
import { ZenGantt } from './zen-gantt';
import { ZenCalendar } from './zen-calendar';
import { ZenPivotTable } from './zen-pivot-table';
import { ZenMiniMap } from './zen-mini-map';
import { ZenDock } from './zen-dock';
import { ZenSpotlight } from './zen-spotlight';
import { ZenSpeedDial } from './zen-speed-dial';
import { ZenMegaMenu } from './zen-mega-menu';
import { ZenAvatarGroup } from './zen-avatar-group';
import { ZenPanorama } from './zen-panorama';

export { 
  ZenApp, ZenPage, ZenGrid, ZenRow, ZenCol,
  ZenStack, ZenMasonry, ZenDivider, ZenSpacer, 
  ZenScrollArea, ZenButton, ZenCard, ZenStatCard, ZenAvatar, ZenBadge, ZenChip, ZenTimeline, ZenTimelineItem, ZenAccordion, ZenAccordionItem, ZenJsonViewer, ZenDiffViewer, ZenQrCode, ZenBarcode, ZenInput, ZenForm,
  ZenNavbar, ZenBottomNav, ZenBottomNavItem,
  ZenTabs, ZenTab, ZenTabPanel, ZenSidebar,
  ZenBreadcrumbs, ZenBreadcrumbItem, ZenStepperNav, ZenStep,
  ZenCommandPalette, ZenCommandItem, ZenFab, ZenFabItem,
  ZenOtpInput, ZenPinInput, ZenCurrencyInput, ZenPhoneInput,
  ZenIbanInput, ZenSmartSelect, ZenCombobox, ZenTagInput,
  ZenDatePicker, ZenSignaturePad, ZenImageCrop, ZenVoiceInput,
  ZenCodeEditor, ZenRichTextEditor, ZenCaptcha,
  ZenList, ZenListItem, ZenSwipeout, ZenVirtualList, ZenInfiniteScroll,
  ZenDataTable, ZenTreeview, ZenTreeItem, ZenKanban,
  ZenDialog, UIManager, ZenSheet, ZenPopup, ZenToast, ToastManager,
  ZenTooltip, ZenPopover, ZenNotification, NotificationManager,
  ZenLazyImg, ZenSwiper, ZenSwiperItem,
  ZenImageGallery, ZenVideoPlayer,
  ZenAudioPlayer, ZenPdfViewer,
  ZenMapView, ZenBarcodeScanner,
  ZenChart, ZenSparkline,
  ZenGauge, ZenHeatmap,
  ZenErrorBoundaryElement, ZenPageState, ZenFormFactoryElement,
  ZenMention, ZenNumberInput, ZenMarkdownEditor, renderSafeMarkdown,
  ZenFormulaInput, evaluateFormula,
  ZenGantt, ZenCalendar, ZenPivotTable,
  ZenMiniMap, ZenDock, ZenSpotlight, ZenSpeedDial, ZenMegaMenu,
  ZenAvatarGroup, ZenPanorama
};

export type { ZenMentionItem } from './zen-mention';
export type { ZenGanttTask } from './zen-gantt';
export type { ZenCalendarEvent } from './zen-calendar';
export type { ZenPivotConfig, ZenPivotAggregator } from './zen-pivot-table';
export type { ZenMiniMapSection } from './zen-mini-map';
export type { ZenDockItem } from './zen-dock';
export type { ZenSpotlightItem } from './zen-spotlight';
export type { ZenSpeedDialAction } from './zen-speed-dial';
export type { ZenMegaMenuSection, ZenMegaMenuGroup, ZenMegaMenuLink } from './zen-mega-menu';
export type { ZenAvatarGroupMember } from './zen-avatar-group';

export function registerComponents() {
  if (typeof customElements !== 'undefined') {
    if (!customElements.get('zen-app')) customElements.define('zen-app', ZenApp);
    if (!customElements.get('zen-page')) customElements.define('zen-page', ZenPage);
    if (!customElements.get('zen-grid')) customElements.define('zen-grid', ZenGrid);
    if (!customElements.get('zen-row')) customElements.define('zen-row', ZenRow);
    if (!customElements.get('zen-col')) customElements.define('zen-col', ZenCol);
    if (!customElements.get('zen-stack')) customElements.define('zen-stack', ZenStack);
    if (!customElements.get('zen-masonry')) customElements.define('zen-masonry', ZenMasonry);
    if (!customElements.get('zen-divider')) customElements.define('zen-divider', ZenDivider);
    if (!customElements.get('zen-spacer')) customElements.define('zen-spacer', ZenSpacer);
    if (!customElements.get('zen-scroll-area')) customElements.define('zen-scroll-area', ZenScrollArea);
    if (!customElements.get('zen-button')) customElements.define('zen-button', ZenButton);
    if (!customElements.get('zen-card')) customElements.define('zen-card', ZenCard);
    if (!customElements.get('zen-stat-card')) customElements.define('zen-stat-card', ZenStatCard);
    if (!customElements.get('zen-avatar')) customElements.define('zen-avatar', ZenAvatar);
    if (!customElements.get('zen-badge')) customElements.define('zen-badge', ZenBadge);
    if (!customElements.get('zen-chip')) customElements.define('zen-chip', ZenChip);
    if (!customElements.get('zen-timeline')) customElements.define('zen-timeline', ZenTimeline);
    if (!customElements.get('zen-timeline-item')) customElements.define('zen-timeline-item', ZenTimelineItem);
    if (!customElements.get('zen-accordion')) customElements.define('zen-accordion', ZenAccordion);
    if (!customElements.get('zen-accordion-item')) customElements.define('zen-accordion-item', ZenAccordionItem);
    if (!customElements.get('zen-json-viewer')) customElements.define('zen-json-viewer', ZenJsonViewer);
    if (!customElements.get('zen-diff-viewer')) customElements.define('zen-diff-viewer', ZenDiffViewer);
    if (!customElements.get('zen-qr-code')) customElements.define('zen-qr-code', ZenQrCode);
    if (!customElements.get('zen-barcode')) customElements.define('zen-barcode', ZenBarcode);
    if (!customElements.get('zen-input')) customElements.define('zen-input', ZenInput);
    if (!customElements.get('zen-form')) customElements.define('zen-form', ZenForm);
    if (!customElements.get('zen-navbar')) customElements.define('zen-navbar', ZenNavbar);
    if (!customElements.get('zen-bottom-nav')) customElements.define('zen-bottom-nav', ZenBottomNav);
    if (!customElements.get('zen-bottom-nav-item')) customElements.define('zen-bottom-nav-item', ZenBottomNavItem);
    if (!customElements.get('zen-tabs')) customElements.define('zen-tabs', ZenTabs);
    if (!customElements.get('zen-tab')) customElements.define('zen-tab', ZenTab);
    if (!customElements.get('zen-tab-panel')) customElements.define('zen-tab-panel', ZenTabPanel);
    if (!customElements.get('zen-sidebar')) customElements.define('zen-sidebar', ZenSidebar);
    if (!customElements.get('zen-breadcrumbs')) customElements.define('zen-breadcrumbs', ZenBreadcrumbs);
    if (!customElements.get('zen-breadcrumb-item')) customElements.define('zen-breadcrumb-item', ZenBreadcrumbItem);
    if (!customElements.get('zen-stepper-nav')) customElements.define('zen-stepper-nav', ZenStepperNav);
    if (!customElements.get('zen-step')) customElements.define('zen-step', ZenStep);
    if (!customElements.get('zen-command-palette')) customElements.define('zen-command-palette', ZenCommandPalette);
    if (!customElements.get('zen-command-item')) customElements.define('zen-command-item', ZenCommandItem);
    if (!customElements.get('zen-fab')) customElements.define('zen-fab', ZenFab);
    if (!customElements.get('zen-fab-item')) customElements.define('zen-fab-item', ZenFabItem);
    if (!customElements.get('zen-otp-input')) customElements.define('zen-otp-input', ZenOtpInput);
    if (!customElements.get('zen-pin-input')) customElements.define('zen-pin-input', ZenPinInput);
    if (!customElements.get('zen-currency-input')) customElements.define('zen-currency-input', ZenCurrencyInput);
    if (!customElements.get('zen-phone-input')) customElements.define('zen-phone-input', ZenPhoneInput);
    if (!customElements.get('zen-iban-input')) customElements.define('zen-iban-input', ZenIbanInput);
    if (!customElements.get('zen-smart-select')) customElements.define('zen-smart-select', ZenSmartSelect);
    if (!customElements.get('zen-combobox')) customElements.define('zen-combobox', ZenCombobox);
    if (!customElements.get('zen-tag-input')) customElements.define('zen-tag-input', ZenTagInput);
    if (!customElements.get('zen-date-picker')) customElements.define('zen-date-picker', ZenDatePicker);
    if (!customElements.get('zen-signature-pad')) customElements.define('zen-signature-pad', ZenSignaturePad);
    if (!customElements.get('zen-image-crop')) customElements.define('zen-image-crop', ZenImageCrop);
    if (!customElements.get('zen-voice-input')) customElements.define('zen-voice-input', ZenVoiceInput);
    if (!customElements.get('zen-code-editor')) customElements.define('zen-code-editor', ZenCodeEditor);
    if (!customElements.get('zen-rich-text-editor')) customElements.define('zen-rich-text-editor', ZenRichTextEditor);
    if (!customElements.get('zen-captcha')) customElements.define('zen-captcha', ZenCaptcha);
    if (!customElements.get('zen-list')) customElements.define('zen-list', ZenList);
    if (!customElements.get('zen-list-item')) customElements.define('zen-list-item', ZenListItem);
    if (!customElements.get('zen-swipeout')) customElements.define('zen-swipeout', ZenSwipeout);
    if (!customElements.get('zen-virtual-list')) customElements.define('zen-virtual-list', ZenVirtualList);
    if (!customElements.get('zen-infinite-scroll')) customElements.define('zen-infinite-scroll', ZenInfiniteScroll);
    if (!customElements.get('zen-data-table')) customElements.define('zen-data-table', ZenDataTable);
    if (!customElements.get('zen-treeview')) customElements.define('zen-treeview', ZenTreeview);
    if (!customElements.get('zen-tree-item')) customElements.define('zen-tree-item', ZenTreeItem);
    if (!customElements.get('zen-kanban')) customElements.define('zen-kanban', ZenKanban);
    if (!customElements.get('zen-dialog')) customElements.define('zen-dialog', ZenDialog);
    if (!customElements.get('zen-sheet')) customElements.define('zen-sheet', ZenSheet);
    if (!customElements.get('zen-popup')) customElements.define('zen-popup', ZenPopup);
    if (!customElements.get('zen-toast')) customElements.define('zen-toast', ZenToast);
    if (!customElements.get('zen-tooltip')) customElements.define('zen-tooltip', ZenTooltip);
    if (!customElements.get('zen-popover')) customElements.define('zen-popover', ZenPopover);
    if (!customElements.get('zen-notification')) customElements.define('zen-notification', ZenNotification);
    if (!customElements.get('zen-lazy-img')) customElements.define('zen-lazy-img', ZenLazyImg);
    if (!customElements.get('zen-swiper')) customElements.define('zen-swiper', ZenSwiper);
    if (!customElements.get('zen-swiper-item')) customElements.define('zen-swiper-item', ZenSwiperItem);
    if (!customElements.get('zen-image-gallery')) customElements.define('zen-image-gallery', ZenImageGallery);
    if (!customElements.get('zen-video-player')) customElements.define('zen-video-player', ZenVideoPlayer);
    if (!customElements.get('zen-audio-player')) customElements.define('zen-audio-player', ZenAudioPlayer);
    if (!customElements.get('zen-pdf-viewer')) customElements.define('zen-pdf-viewer', ZenPdfViewer);
    if (!customElements.get('zen-map-view')) customElements.define('zen-map-view', ZenMapView);
    if (!customElements.get('zen-barcode-scanner')) customElements.define('zen-barcode-scanner', ZenBarcodeScanner);
    if (!customElements.get('zen-chart')) customElements.define('zen-chart', ZenChart);
    if (!customElements.get('zen-sparkline')) customElements.define('zen-sparkline', ZenSparkline);
    if (!customElements.get('zen-gauge')) customElements.define('zen-gauge', ZenGauge);
    if (!customElements.get('zen-heatmap')) customElements.define('zen-heatmap', ZenHeatmap);
    if (!customElements.get('zen-error-boundary')) customElements.define('zen-error-boundary', ZenErrorBoundaryElement);
    if (!customElements.get('zen-page-state')) customElements.define('zen-page-state', ZenPageState);
    if (!customElements.get('zen-form-factory')) customElements.define('zen-form-factory', ZenFormFactoryElement);
    if (!customElements.get('zen-mention')) customElements.define('zen-mention', ZenMention);
    if (!customElements.get('zen-number-input')) customElements.define('zen-number-input', ZenNumberInput);
    if (!customElements.get('zen-markdown-editor')) customElements.define('zen-markdown-editor', ZenMarkdownEditor);
    if (!customElements.get('zen-formula-input')) customElements.define('zen-formula-input', ZenFormulaInput);
    if (!customElements.get('zen-gantt')) customElements.define('zen-gantt', ZenGantt);
    if (!customElements.get('zen-calendar')) customElements.define('zen-calendar', ZenCalendar);
    if (!customElements.get('zen-pivot-table')) customElements.define('zen-pivot-table', ZenPivotTable);
    if (!customElements.get('zen-mini-map')) customElements.define('zen-mini-map', ZenMiniMap);
    if (!customElements.get('zen-dock')) customElements.define('zen-dock', ZenDock);
    if (!customElements.get('zen-spotlight')) customElements.define('zen-spotlight', ZenSpotlight);
    if (!customElements.get('zen-speed-dial')) customElements.define('zen-speed-dial', ZenSpeedDial);
    if (!customElements.get('zen-mega-menu')) customElements.define('zen-mega-menu', ZenMegaMenu);
    if (!customElements.get('zen-avatar-group')) customElements.define('zen-avatar-group', ZenAvatarGroup);
    if (!customElements.get('zen-panorama')) customElements.define('zen-panorama', ZenPanorama);
  }
}
