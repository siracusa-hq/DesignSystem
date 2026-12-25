// Utilities
export { cn } from './lib/cn';
export { createContext } from './lib/create-context';
// 表計算ソフトとの貼り付け・コピーを、SpreadsheetGrid と同じ読み方で扱う
export { formatClipboardTable, parseClipboardTable } from './lib/clipboard-table';
export { parseNumberText } from './lib/normalize-text';

// Hooks
export { useBreakpoint, BREAKPOINTS, type Breakpoint } from './hooks';
export { useDisplayMode, type DisplayMode } from './hooks';
export { useOnlineStatus } from './hooks';
export { useViewportHeight } from './hooks';
export { useInstallPrompt } from './hooks';
export { useTheme, type UseThemeOptions, type UseThemeReturn } from './hooks/use-theme';
export { useDebounce, useDebouncedCallback, type DebouncedFunction } from './hooks';
export { useThrottle, useThrottledCallback, type ThrottledFunction } from './hooks';

// Theme
export {
  ThemeProvider,
  useTheme as useThemeContext,
  type ThemeProviderProps,
  type Theme,
  type ResolvedTheme,
} from './components/theme-provider';

// Components
export { Button, buttonVariants, type ButtonProps } from './components/button';
export { Badge, badgeVariants, type BadgeProps } from './components/badge';
export {
  Avatar,
  AvatarImage,
  AvatarFallback,
  AvatarStatus,
  avatarVariants,
  type AvatarProps,
  type AvatarImageProps,
  type AvatarFallbackProps,
  type AvatarStatusProps,
  type AvatarStatusType,
} from './components/avatar';
export { AvatarGroup, type AvatarGroupProps } from './components/avatar-group';
export { Separator, type SeparatorProps } from './components/separator';
export { Skeleton, type SkeletonProps } from './components/skeleton';
export { Spinner, spinnerVariants, type SpinnerProps } from './components/spinner';
export {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from './components/card';
export {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from './components/tooltip';
export { InfoTip, type InfoTipProps } from './components/info-tip';
export {
  Toast,
  ToastAction,
  ToastClose,
  ToastTitle,
  ToastDescription,
  ToastProvider,
  ToastViewport,
  toastVariants,
  type ToastProps,
  type ToastActionElement,
} from './components/toast';
export { useToast, toast } from './components/toast';
export { Toaster } from './components/toast';

// Form Atoms
export { Label, type LabelProps } from './components/label';
export { Input, inputVariants, type InputProps } from './components/input';
export {
  Textarea,
  textareaVariants,
  type TextareaProps,
} from './components/textarea';
export { Checkbox, type CheckboxProps } from './components/checkbox';
export {
  RadioGroup,
  RadioGroupItem,
  type RadioGroupProps,
  type RadioGroupItemProps,
} from './components/radio-group';
export { Switch, switchVariants, type SwitchProps } from './components/switch';

// Form Composites
export {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectLabel,
  SelectSeparator,
} from './components/select';
export { NumberInput, type NumberInputProps } from './components/number-input';
export { DatePicker, type DatePickerProps } from './components/date-picker';
export {
  DateRangePicker,
  type DateRangePickerProps,
  type DateRange,
} from './components/date-picker';
export {
  Combobox,
  type ComboboxProps,
  type ComboboxOption,
} from './components/combobox';
export {
  MultiSelect,
  type MultiSelectProps,
  type MultiSelectOption,
} from './components/multi-select';
export {
  Autocomplete,
  type AutocompleteProps,
  type AutocompleteOption,
} from './components/autocomplete';
export {
  CompanyLookupField,
  type CompanyLookupFieldProps,
  type CompanyCandidate,
  type CompanyAddress,
} from './components/company-lookup-field';

// Form Patterns
export {
  FormField,
  FormLabel,
  FormControl,
  FormDescription,
  FormMessage,
  useFormField,
  type FormFieldProps,
  type FormLabelProps,
  type FormControlProps,
  type FormDescriptionProps,
  type FormMessageProps,
} from './components/form-field';
export {
  DynamicFormField,
  getFieldComponent,
  type DynamicFormFieldProps,
  type FieldType,
  type FieldOption,
} from './components/dynamic-form-field';
export {
  FormLayout,
  formLayoutVariants,
  FormSection,
  FormActions,
  type FormLayoutProps,
  type FormSectionProps,
  type FormActionsProps,
} from './components/form-layout';

// Alert
export {
  Alert,
  AlertTitle,
  AlertDescription,
  AlertAction,
  alertVariants,
  type AlertProps,
} from './components/alert';

// Feedback
export { Progress, progressVariants, type ProgressProps } from './components/progress';
export {
  Stepper,
  stepIndicatorVariants,
  type StepperProps,
  type StepItem,
  type StepStatus,
  type StepperConnector,
} from './components/stepper';

// Accordion / Collapsible
export {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from './components/accordion';
export {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from './components/collapsible';

// TagInput
export {
  TagInput,
  type TagInputProps,
  type TagInputOption,
} from './components/tag-input';

// FileUpload
export {
  FileUpload,
  FileUploadDropzone,
  FileUploadList,
  FileUploadTrigger,
  FileUploadErrors,
  type FileUploadProps,
  type FileUploadDropzoneProps,
  type FileUploadListProps,
  type FileUploadTriggerProps,
  type FileUploadErrorsProps,
} from './components/file-upload';

// Data Display
export {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  type TabsListProps,
} from './components/tabs';
export {
  EmptyState,
  EmptyStateIcon,
  EmptyStateTitle,
  EmptyStateDescription,
  EmptyStateActions,
  type EmptyStateProps,
} from './components/empty-state';
export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableRow,
  TableHead,
  TableCell,
  TableCaption,
} from './components/table';
export {
  DataTable,
  DataTableColumnHeader,
  DataTablePagination,
  DataTableToolbar,
  type DataTableProps,
} from './components/data-table';
export {
  FilterBar,
  FilterBarGroup,
  FilterChip,
  ActiveFilters,
  FilterBarActions,
  FilterSelector,
  FilterChipSelect,
  type FilterChipProps,
  type ActiveFiltersProps,
  type FilterOption,
  type FilterSelectorProps,
  type FilterChipSelectProps,
} from './components/filter-bar';

// Breadcrumb
export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
  type BreadcrumbLinkProps,
} from './components/breadcrumb';

// AlertDialog
export {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogPortal,
  AlertDialogOverlay,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogBody,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
} from './components/alert-dialog';

// DescriptionList
export {
  DescriptionList,
  DescriptionListItem,
  DescriptionListTerm,
  DescriptionListDetails,
  descriptionListVariants,
  type DescriptionListProps,
} from './components/description-list';

// ToggleGroup
export {
  ToggleGroup,
  ToggleGroupItem,
  toggleGroupItemVariants,
  type ToggleGroupProps,
  type ToggleGroupItemProps,
} from './components/toggle-group';

// ContextMenu
export {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuPortal,
  ContextMenuSub,
  ContextMenuSubTrigger,
  ContextMenuSubContent,
  ContextMenuRadioGroup,
  ContextMenuItem,
  ContextMenuCheckboxItem,
  ContextMenuRadioItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  type ContextMenuItemProps,
} from './components/context-menu';

// CopyButton
export { CopyButton, type CopyButtonProps } from './components/copy-button';

// Slider
export { Slider, type SliderProps } from './components/slider';

// Tree
export { Tree, type TreeProps, type TreeNode } from './components/tree';

// Resizable
export {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
  type ResizableHandleProps,
} from './components/resizable';

// NotificationCenter
export {
  NotificationCenter,
  type NotificationCenterProps,
  type NotificationItem,
} from './components/notification-center';

// ScrollArea
export { ScrollArea, ScrollBar } from './components/scroll-area';

// Timeline (Vertical)
export {
  Timeline,
  TimelineItem as VerticalTimelineItem,
  TimelineIcon,
  TimelineConnector,
  TimelineContent,
  TimelineTime,
  timelineIconVariants,
  type TimelineIconProps,
} from './components/timeline';

// CodeBlock
export { CodeBlock, type CodeBlockProps } from './components/code-block';

// MaskedInput
export {
  MaskedInput,
  MASK_PHONE_JP,
  MASK_POSTAL_JP,
  MASK_CREDIT_CARD,
  MASK_DATE,
  type MaskedInputProps,
} from './components/masked-input';

// EditableCell
export { EditableCell, type EditableCellProps } from './components/editable-cell';

// Kanban
export {
  KanbanBoard,
  KanbanColumn,
  KanbanCard,
  type KanbanBoardProps,
  type KanbanColumnProps,
  type KanbanCardProps,
} from './components/kanban';

// Navigation + Layout
export {
  Popover,
  PopoverTrigger,
  PopoverAnchor,
  PopoverContent,
} from './components/popover';
export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuRadioGroup,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  type DropdownMenuItemProps,
} from './components/dropdown-menu';
export {
  Dialog,
  DialogTrigger,
  DialogClose,
  DialogOverlay,
  DialogContent,
  DialogHeader,
  DialogBody,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from './components/dialog';
export {
  CommandPalette,
  CommandPaletteGroup,
  CommandPaletteItem,
  CommandPaletteSeparator,
  CommandPaletteEmpty,
  CommandPaletteShortcut,
  type CommandPaletteProps,
  type CommandPaletteGroupProps,
  type CommandPaletteItemProps,
} from './components/command-palette';
export {
  DrawerProvider,
  Drawer,
  DrawerTrigger,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerFooter,
  type DrawerProps,
  type DrawerContentProps,
} from './components/drawer';
export {
  AppShell,
  AppShellSidebar,
  AppShellHeader,
  AppShellContent,
  AppShellFooter,
  useAppShell,
  type AppShellProps,
} from './components/app-shell';
export {
  SidebarNav,
  SidebarNavGroup,
  SidebarNavItem,
  type SidebarNavGroupProps,
  type SidebarNavItemProps,
} from './components/sidebar-nav';
export {
  SpreadsheetGrid,
  getSpreadsheetErrors,
  type SpreadsheetGridProps,
  type SpreadsheetGridHandle,
  type SpreadsheetColumn,
  type SpreadsheetTierField,
  type SpreadsheetColumnType,
  type SpreadsheetSelectOption,
  type SpreadsheetCellValue,
  type SpreadsheetRow,
  type SpreadsheetError,
  type SpreadsheetOption,
  type SpreadsheetCellRef,
  type SpreadsheetSelection,
  type SpreadsheetMenuTarget,
  type SpreadsheetWriteSource,
  type SpreadsheetWriteContext,
} from './components/spreadsheet-grid';
export {
  SecondaryNav,
  SecondaryNavHeader,
  SecondaryNavSection,
  SecondaryNavItem,
  type SecondaryNavProps,
  type SecondaryNavSectionProps,
  type SecondaryNavItemProps,
} from './components/secondary-nav';
export {
  AuthLayout,
  AuthLayoutForm,
  AuthLayoutVisual,
  AuthLayoutCentered,
  type AuthLayoutProps,
  type AuthLayoutFormProps,
  type AuthLayoutVisualProps,
  type AuthLayoutCenteredProps,
  AuthVisualContent,
  AuthVisualBackdrop,
  AuthVisualTitle,
  AuthVisualAccent,
  AuthVisualDescription,
  AuthVisualFeatures,
  AuthVisualFeature,
  AuthVisualQuote,
  AuthVisualLogos,
  AuthVisualStat,
  type AuthVisualContentProps,
  type AuthVisualBackdropProps,
  type AuthVisualTitleProps,
  type AuthVisualAccentProps,
  type AuthVisualDescriptionProps,
  type AuthVisualFeaturesProps,
  type AuthVisualFeatureProps,
  type AuthVisualQuoteProps,
  type AuthVisualLogosProps,
  type AuthVisualStatProps,
} from './components/auth-layout';
export {
  EmailChangePanel,
  type EmailChangePanelProps,
  type EmailChangeFailure,
  type EmailChangeRequestResult,
  type EmailChangeConfirmResult,
} from './components/email-change-panel';

// PWA Components
export {
  BottomNavigation,
  BottomNavigationItem,
  type BottomNavigationProps,
  type BottomNavigationItemProps,
} from './components/bottom-navigation';
export {
  OfflineIndicator,
  type OfflineIndicatorProps,
} from './components/offline-indicator';
export {
  InstallPrompt,
  type InstallPromptProps,
} from './components/install-prompt';
export {
  PullToRefresh,
  type PullToRefreshProps,
} from './components/pull-to-refresh';

// Print / 帳票
export {
  PrintDocument,
  printDocumentVariants,
  PrintHeader,
  PrintFooter,
  PrintTable,
  PrintTableHeader,
  PrintTableBody,
  PrintTableFooter,
  PrintTableRow,
  PrintTableHead,
  PrintTableCell,
  PrintField,
  PrintFieldGroup,
  printFieldGroupVariants,
  PrintDivider,
  type PrintDocumentProps,
  type PrintHeaderProps,
  type PrintFooterProps,
  type PrintTableProps,
  type PrintTableHeaderProps,
  type PrintTableBodyProps,
  type PrintTableFooterProps,
  type PrintTableRowProps,
  type PrintTableHeadProps,
  type PrintTableCellProps,
  type PrintFieldProps,
  type PrintFieldGroupProps,
  type PrintDividerProps,
} from './components/print';

// Calendar
export {
  CalendarView,
  type CalendarViewProps,
  type CalendarViewMode,
  type CalendarEvent,
} from './components/calendar-view';

// Timeline
export {
  TimelineGrid,
  TimelineAxis,
  TimelineRow,
  TimelineBar,
  TimelineGroup,
  TimelineTodayLine,
  generateColumns,
  getColumnSpanDays,
  diffDays,
  addDays,
  formatDay,
  startOfDay,
  type TimelineGridProps,
  type TimelineAxisProps,
  type TimelineRowProps,
  type TimelineBarProps,
  type TimelineGroupProps,
  type TimelineTodayLineProps,
  type TimelineItem,
  type TimelineGranularity,
  type TimelineColorVariant,
} from './components/timeline-grid';

// Chart / Dashboard
export { StatCard, type StatCardProps } from './components/stat-card';
export { ChartContainer, type ChartContainerProps } from './components/chart-container';
export {
  DashboardGrid,
  dashboardGridVariants,
  DashboardSection,
  DashboardPanel,
  type DashboardGridProps,
  type DashboardSectionProps,
  type DashboardPanelProps,
  type ResponsiveColSpan,
} from './components/dashboard-grid';
export {
  chartColors,
  type ChartCategoricalColors,
  type ChartSemanticColors,
} from './tokens/chart-theme';
export {
  getChartColors,
  getChartSubtleColors,
  getChartTheme,
  ChartTooltip,
  ChartLegend,
  type ChartTooltipProps,
  type ChartLegendProps,
} from './components/chart';
