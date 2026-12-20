# مرجع خودکار گزینه‌ها و پیش‌فرض‌های منجمد (`DEFAULTS` — `#53`)

این سند از استخراج خودکار اینترفیس‌های `*Options` و ثابت‌های منجمد `DEFAULTS` در تمام پکیج‌های `@zenith/*` تولید شده است.

| پکیج | اینترفیس(های) Options | ثابت(های) Frozen DEFAULTS |
|---|---|---|
| `@zenith/a11y` | `LiveRegionOptions`, `RouteAnnouncerOptions`, `FocusTrapOptions`, `FocusableOptions`, `RovingOptions` | `DEFAULTS`, `ROVING_DEFAULTS` |
| `@zenith/actions` | `ActionRegisterOptions` | `DEFAULTS` |
| `@zenith/adapter-edge` | `EdgeHandlerOptions` | `DEFAULTS` |
| `@zenith/adapter-node` | `NodeHandlerOptions`, `NodeServerOptions`, `StaticOptions` | `DEFAULTS` |
| `@zenith/analytics` | `TrackBindingOptions`, `AnalyticsPluginOptions`, `AnalyticsOptions` | `DEFAULTS` |
| `@zenith/auth` | `AuthPluginOptions` | `AUTH_CONFIG_DEFAULTS`, `FUNCTIONAL_AUTH_CONFIG_DEFAULTS` |
| `@zenith/auth-oauth` | `JwtVerifyOptions`, `OAuthClientOptions` | `DEFAULTS` |
| `@zenith/cache` | `CacheOptions`, `EntryOptions`, `CacheLoadOptions` | `DEFAULTS` |
| `@zenith/charts` | `ChartOptions` | `DEFAULTS` |
| `@zenith/cli` | `LighthouseOptions`, `OutputSessionOptions`, `SsgCliOptions` | `DEFAULTS` |
| `@zenith/codemod` | `RunCodemodsOptions` | `DEFAULTS` |
| `@zenith/compiler` | `CompilerOptions`, `ParityRunnerOptions` | `DEFAULTS` |
| `@zenith/components` | `LoadComponentOptions` | `DEFAULTS` |
| `@zenith/create-zenith` | — | `DEFAULTS` |
| `@zenith/data` | `PerformFetchOptions`, `FetchCacheReadOptions`, `FetchCacheWriteOptions`, `ProcessFetchWithCacheOptions`, `InfiniteQueryOptions`, `MutationOptions` | `DEFAULTS` |
| `@zenith/data-table` | `DataTableOptions`, `CsvExportOptions`, `ColumnFilterOptions` | `DEFAULTS` |
| `@zenith/devtools` | `PanelStateChangeOptions`, `StaticForOptions`, `ResourceDestroyOptions` | `DEFAULTS` |
| `@zenith/devtools-core` | `DevtoolsCoreOptions`, `GraphSignalOptions`, `GraphDirectiveOptions` | `DEVTOOLS_CORE_DEFAULTS` |
| `@zenith/error-boundary` | `ErrorReporterOptions`, `ErrorBoundaryRetryOptions`, `ErrorBoundaryOptions` | `DEFAULTS` |
| `@zenith/events` | `FindBindingOptions`, `FindClosestActionElementOptions`, `DelegateEventOptions`, `InitEventDelegationOptions`, `ApplyBehaviorModifiersOptions` | `DEFAULTS` |
| `@zenith/feature-flags` | `FlagsOptions` | `DEFAULTS` |
| `@zenith/form` | `FormOptions`, `AdvancedFormOptions`, `FieldValidationOptions`, `AsyncFieldValidationOptions`, `AsyncFormValidationOptions`, `LifecycleValidationOptions`, `MoveFormItemOptions`, `AddFormFieldOptions` | `DEFAULTS` |
| `@zenith/head` | `HeadOptions` | `DEFAULTS` |
| `@zenith/http` | `ZenithHttpOptions`, `HttpRequestOptions` | `RETRY_CONFIG_DEFAULTS`, `CACHE_CONFIG_DEFAULTS`, `HTTP_REQUEST_OPTIONS_DEFAULTS` |
| `@zenith/i18n` | `I18nDirectiveOptions`, `LocaleFormatOptions`, `CurrencyFormatOptions`, `I18nOptions`, `TCallOptions` | `DEFAULTS`, `I18N_DEFAULTS` |
| `@zenith/jalali` | `JalaliOptions` | `DEFAULTS` |
| `@zenith/language-server` | `ZenithDiagnosticsOptions`, `ZenithFormatOptions`, `ZenithLanguageServerOptions`, `ZenithStdioTransportOptions`, `LspFormattingOptions` | `FORMAT_DEFAULTS`, `DEFAULTS` |
| `@zenith/logger` | `OnceOptions`, `ConsoleSinkOptions`, `BufferSinkOptions`, `BeaconSinkOptions`, `LoggerOptions` | `DEFAULTS` |
| `@zenith/mock` | `MockResponseOptions`, `MockOptions`, `FetchMockOptions`, `MockWorkerOptions`, `InstallWorkerOptions` | `DEFAULTS` |
| `@zenith/notifications` | `NotifyOptions`, `ConfirmOptions`, `AlertOptions` | `DEFAULTS` |
| `@zenith/realtime` | `ReconnectOptions`, `RealtimeOptions` | `DEFAULTS` |
| `@zenith/resource` | `RequestOptions` | `DEFAULTS` |
| `@zenith/router` | `RouterRouteAnnouncerOptions`, `NavigateOptions` | `DEFAULTS` |
| `@zenith/runtime` | `ZenStartOptions`, `CustomDirectiveOptions`, `ParityDivergenceOptions`, `ParityAssertionOptions` | `ZEN_START_OPTIONS_DEFAULTS` |
| `@zenith/runtime-core` | `AppSsrOptions`, `AppOptions`, `ResolvedAppOptions` | `APP_OPTIONS_DEFAULTS` |
| `@zenith/schema` | `ParseJsonAttrOptions`, `ValidateOptions`, `DefinedOptions` | `DEFAULTS` |
| `@zenith/security` | `CSPOptions`, `SanitizeOptions`, `SafeInnerHTMLOptions` | `DEFAULTS` |
| `@zenith/service-worker` | `CacheStrategyOptions`, `UnregisterSWOptions`, `RetryWithBackoffOptions`, `VersionedCacheNameOptions`, `RegisterSWOptions` | `SW_RUNTIME_CONFIG_DEFAULTS`, `ROUTE_CONFIG_DEFAULTS`, `SW_CONFIG_DEFAULTS`, `REGISTER_SW_OPTIONS_DEFAULTS` |
| `@zenith/ssg` | `SsgOptions` | `DEFAULTS` |
| `@zenith/ssr` | `EdgeRenderOptions`, `SSRAdapterOptions`, `RaceWithTimeoutOptions`, `RenderOptions`, `RenderSSRHeadOptions`, `StreamOptions`, `RequestStateOptions`, `PrerenderOptions` | `DEFAULTS` |
| `@zenith/state` | `AsyncOptions`, `WatchOptions` | `DEFAULTS` |
| `@zenith/storage` | `DriverByNameOptions`, `CreateStorageSignalOptions`, `CookieOptions`, `IDBOptions`, `SetOptions`, `StorageOptions`, `PersistOptions` | `DEFAULTS` |
| `@zenith/store` | `StorePersistOptions` | `DEFAULTS` |
| `@zenith/suspense` | `SuspenseContextOptions`, `SuspenseOptions`, `TrackPromiseOptions`, `WithTimeoutOptions` | `DEFAULTS` |
| `@zenith/templates` | `ScaffoldOptions` | `DEFAULTS` |
| `@zenith/testing` | `A11yAuditOptions`, `DirectiveTestOptions`, `TestRenderOptions` | `DEFAULTS` |
| `@zenith/testing-e2e` | `TestBridgeOptions`, `BrowserMountOptions`, `E2eOptions` | `DEFAULTS` |
| `@zenith/theme` | `ThemeOptions` | `DEFAULTS` |
| `@zenith/transition` | `AnimateCallOptions`, `AnimateDirectionOptions`, `AnimateGroupOptions`, `TransitionOptions`, `LegacyDirectionOptions` | `DEFAULTS` |
| `@zenith/ui` | `WatchUIOptions`, `PortalOptions`, `ComputePositionOptions` | `DEFAULTS` |
| `@zenith/unplugin-zenith` | `HtmlSourceMapOptions`, `TransformHtmlOptions`, `VitePluginCompileOptions`, `ZenithPluginOptions`, `ZenithUnpluginOptions` | `COMPILE_OPTIONS_DEFAULTS`, `ZENITH_PLUGIN_OPTIONS_DEFAULTS`, `DEFAULTS` |
| `@zenith/virtual-list` | `VirtualListOptions`, `AnimateItemOptions` | `DEFAULTS` |
| `@zenith/zenith` | `ZenithOptions`, `WatchOptions` | `ZENITH_OPTIONS_DEFAULTS` |
