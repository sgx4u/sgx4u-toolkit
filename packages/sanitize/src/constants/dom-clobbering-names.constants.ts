/**
 * Values of `id` and `name` that would clobber a built-in property.
 *
 * A form control or image named `cookie` makes `document.cookie` return the
 * element, and an element with `id="location"` can shadow a global that
 * script reads. Content that is allowed to set `id` or `name` must not be
 * able to pick one of these values.
 *
 * The list is every member name (attributes and operations, not
 * constructors) of the interfaces behind `window`, `document`, and a
 * `<form>` element, plus the interfaces and mixins they inherit from or
 * include (`EventTarget`, `Node`, `Element`, `HTMLElement`, `ParentNode`,
 * `GlobalEventHandlers`, and so on), plus the names on `Object.prototype`.
 * It is the same question DOMPurify asks at run time, `value in document ||
 * value in formElement`, answered ahead of time because this package has no
 * DOM. The names come from the WHATWG and W3C IDL in `@webref/idl` 3.88.0
 * (November 2026), run through `webidl2`. Matching is exact and
 * case-sensitive, as named property lookup is.
 *
 * A browser can add properties later and a page can define its own
 * globals, so this list narrows the risk and does not remove it.
 * Chromium names that are not in this IDL snapshot live in
 * {@link chromiumDocumentClobberingNames}, beside this string, so a
 * later IDL refresh does not drop them and the two sources stay distinct.
 * That extra list includes document-chain names and element-level names
 * (`Element` / `HTMLElement`) that clobber on a `<form>` in Chromium.
 */
const domClobberingNames = `
    ATTRIBUTE_NODE CDATA_SECTION_NODE COMMENT_NODE DOCUMENT_FRAGMENT_NODE DOCUMENT_NODE
    DOCUMENT_POSITION_CONTAINED_BY DOCUMENT_POSITION_CONTAINS
    DOCUMENT_POSITION_DISCONNECTED DOCUMENT_POSITION_FOLLOWING
    DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC DOCUMENT_POSITION_PRECEDING
    DOCUMENT_TYPE_NODE ELEMENT_NODE ENTITY_NODE ENTITY_REFERENCE_NODE NOTATION_NODE
    PROCESSING_INSTRUCTION_NODE TEXT_NODE URL __defineGetter__ __defineSetter__
    __lookupGetter__ __lookupSetter__ __proto__ acceptCharset accessKey accessKeyLabel
    action activeElement activeViewTransition addEventListener adoptNode
    adoptedStyleSheets after afterHTML afterHTMLUnsafe alert alinkColor all anchors
    animate append appendChild appendHTML appendHTMLUnsafe applets
    ariaActiveDescendantElement ariaAtomic ariaAutoComplete ariaBrailleLabel
    ariaBrailleRoleDescription ariaBusy ariaChecked ariaColCount ariaColIndex
    ariaColIndexText ariaColSpan ariaControlsElements ariaCurrent
    ariaDescribedByElements ariaDescription ariaDetailsElements ariaDisabled
    ariaErrorMessageElements ariaExpanded ariaFlowToElements ariaHasPopup ariaHidden
    ariaInvalid ariaKeyShortcuts ariaLabel ariaLabelledByElements ariaLevel ariaLive
    ariaModal ariaMultiLine ariaMultiSelectable ariaNotify ariaOrientation
    ariaOwnsElements ariaPlaceholder ariaPosInSet ariaPressed ariaReadOnly ariaRelevant
    ariaRequired ariaRoleDescription ariaRowCount ariaRowIndex ariaRowIndexText
    ariaRowSpan ariaSelected ariaSetSize ariaSort ariaValueMax ariaValueMin ariaValueNow
    ariaValueText assignedSlot atob attachInternals attachShadow attributeStyleMap
    attributes autocapitalize autocomplete autocorrect autofocus baseURI before
    beforeHTML beforeHTMLUnsafe bgColor blur body browser btoa caches
    cancelAnimationFrame cancelIdleCallback captureEvents caretPositionFromPoint
    characterSet charset checkValidity checkVisibility childElementCount childNodes
    children classList className clear clearInterval clearTimeout click clientHeight
    clientInformation clientLeft clientTop clientWidth cloneNode close closed closest
    compareDocumentPosition compatMode computedStyleMap confirm constructor
    containerTiming containerTimingIgnore contains contentEditable contentType
    convertPointFromNode convertQuadFromNode convertRectFromNode cookie cookieStore
    crashReport createAttribute createAttributeNS createCDATASection createComment
    createDocumentFragment createElement createElementNS createEvent createExpression
    createImageBitmap createNSResolver createNodeIterator createProcessingInstruction
    createRange createTextNode createTreeWalker credentialless crossOriginIsolated
    crypto currentCSSZoom currentScript customElementRegistry customElements dataset
    defaultView designMode devicePixelRatio dir dispatchEvent doctype document
    documentElement documentPictureInPicture documentURI domain draggable editContext
    elementFromPoint elementTiming elements elementsFromPoint embeds encoding enctype
    enterKeyHint evaluate event execCommand exitFullscreen exitPictureInPicture
    exitPointerLock external fence fetch fetchLater fgColor firstChild firstElementChild
    focus focusableAreas fonts forms fragmentDirective frameElement frames fullscreen
    fullscreenElement fullscreenEnabled getAnimations getAttribute getAttributeNS
    getAttributeNames getAttributeNode getAttributeNodeNS getBoundingClientRect
    getBoxQuads getClientRects getComputedStyle getDigitalGoodsService getElementById
    getElementsByClassName getElementsByName getElementsByTagName getElementsByTagNameNS
    getHTML getRegionFlowRanges getRootNode getScreenDetails getSelection
    getSpatialNavigationContainer hasAttribute hasAttributeNS hasAttributes
    hasChildNodes hasFocus hasOwnProperty hasPointerCapture hasPrivateToken
    hasRedemptionRecord hasStorageAccess hasUnpartitionedCookieAccess head headingOffset
    headingReset hidden hidePopover history htmlCustomElementRegistry id images
    implementation importNode indexedDB inert innerHTML innerHeight innerText innerWidth
    inputEncoding inputMode insertAdjacentElement insertAdjacentHTML insertAdjacentText
    insertBefore isConnected isContentEditable isDefaultNamespace isEqualNode
    isPrototypeOf isSameNode isSecureContext lang lastChild lastElementChild
    lastModified launchQueue length linkColor links localName localStorage location
    locationbar lookupNamespaceURI lookupPrefix matchContainer matchMedia matches
    maximize measureElement measureText menubar method minimize modelContext moveBefore
    moveBy moveTo name namedFlows namespaceURI navigate navigation navigator
    nextElementSibling nextSibling noValidate nodeName nodeType nodeValue nonce
    normalize offsetHeight offsetLeft offsetParent offsetTop offsetWidth onabort
    onafterprint onanimationcancel onanimationend onanimationiteration onanimationstart
    onappinstalled onauxclick onbeforeinput onbeforeinstallprompt onbeforematch
    onbeforeprint onbeforetoggle onbeforeunload onbeforexrselect onblur oncancel
    oncanplay oncanplaythrough onchange onclick onclose oncommand oncontextlost
    oncontextmenu oncontextrestored oncopy oncuechange oncut ondblclick ondevicemotion
    ondeviceorientation ondeviceorientationabsolute ondrag ondragend ondragenter
    ondragleave ondragover ondragstart ondrop ondurationchange onemptied onended onerror
    onfencedtreeclick onfocus onformdata onfreeze onfullscreenchange onfullscreenerror
    ongamepadconnected ongamepaddisconnected ongotpointercapture onhashchange oninput
    oninstallresult oninvalid onkeydown onkeypress onkeyup onlanguagechange onload
    onloadeddata onloadedmetadata onloadstart onlostpointercapture onmessage
    onmessageerror onmousedown onmouseenter onmouseleave onmousemove onmouseout
    onmouseover onmouseup onoffline ononline onorientationchange onoverscrollcancel
    onoverscrollchanging onoverscrollend onoverscrollstart onpagehide onpagereveal
    onpageshow onpageswap onpaste onpause onplay onplaying onpointercancel onpointerdown
    onpointerenter onpointerleave onpointerlockchange onpointerlockerror onpointermove
    onpointerout onpointerover onpointerrawupdate onpointerup onpopstate
    onportalactivate onprerenderingchange onprogress onratechange onreadystatechange
    onrejectionhandled onreset onresize onresume onscroll onscrollend
    onsecuritypolicyviolation onseeked onseeking onselect onselectionchange
    onselectstart onslotchange onsnapchanged onsnapchanging onstalled onstorage onsubmit
    onsuspend ontimeupdate ontoggle ontouchcancel ontouchend ontouchmove ontouchstart
    ontransitioncancel ontransitionend ontransitionrun ontransitionstart
    onunhandledrejection onunload onvisibilitychange onvolumechange onwaiting
    onwebkitanimationend onwebkitanimationiteration onwebkitanimationstart
    onwebkittransitionend onwheel open opener orientation origin originAgentCluster
    outerHTML outerHeight outerText outerWidth overscrollArea overscrollContainer
    ownerDocument pageXOffset pageYOffset parent parentElement parentNode parseHTML
    parseHTMLUnsafe part performance permissionsPolicy personalbar
    pictureInPictureElement pictureInPictureEnabled plugins pointerLockElement popover
    portalHost postMessage prefix prepend prependHTML prependHTMLUnsafe prerendering
    previousElementSibling previousSibling print prompt propertyIsEnumerable pseudo
    pushManager queryCommandEnabled queryCommandIndeterm queryCommandState
    queryCommandSupported queryCommandValue queryLocalFonts querySelector
    querySelectorAll queueMicrotask readyState referrer regionOverset rel relList
    releaseEvents releasePointerCapture remove removeAttribute removeAttributeNS
    removeAttributeNode removeChild removeEventListener replaceChild replaceChildren
    replaceWith replaceWithHTML replaceWithHTMLUnsafe reportError reportValidity
    requestAnimationFrame requestFullscreen requestIdleCallback requestPointerLock
    requestResize requestStorageAccess requestSubmit reset resizeBy resizeTo restore
    role rootElement scheduler screen screenLeft screenTop screenX screenY scripts
    scroll scrollBy scrollHeight scrollIntoView scrollLeft scrollParent scrollTo
    scrollTop scrollWidth scrollX scrollY scrollbars scrollingElement self
    sessionStorage setAttribute setAttributeNS setAttributeNode setAttributeNodeNS
    setHTML setHTMLUnsafe setInterval setPointerCapture setResizable setTimeout
    shadowRoot showDirectoryPicker showOpenFilePicker showPopover showSaveFilePicker
    slot spatialNavigationSearch speechSynthesis spellcheck startViewTransition status
    statusbar stop streamAfterHTML streamAfterHTMLUnsafe streamAppendHTML
    streamAppendHTMLUnsafe streamBeforeHTML streamBeforeHTMLUnsafe streamHTML
    streamHTMLUnsafe streamPrependHTML streamPrependHTMLUnsafe streamReplaceWithHTML
    streamReplaceWithHTMLUnsafe structuredClone style styleSheets submit tabIndex
    tagName target textContent timeline title toLocaleString toString toggleAttribute
    togglePopover toolbar top translate trustedTypes valueOf viewport
    virtualKeyboardPolicy visibilityState visualViewport vlinkColor wasDiscarded
    webkitMatchesSelector when window write writeln writingSuggestions
`;

/**
 * Names observed on Chromium's `document` prototype chain, and on
 * `Element` / `HTMLElement`, that are not in the `@webref/idl` snapshot
 * above. The element-level names clobber on a `<form>` when a control
 * or image uses them as `id` or `name`.
 *
 * They are vendor-prefixed, legacy, or experimental, so they never
 * appear in the IDL, and each one really clobbers in Chromium. This
 * list is not generated; it is kept next to the IDL names so their
 * provenance stays accurate.
 */
const chromiumDocumentClobberingNames = `
    ariaActionsElements browsingTopics caretRangeFromPoint featurePolicy
    focusGroup focusGroupStart
    onbeforecopy onbeforecut onbeforepaste
    oncontentvisibilityautostatechange onmousewheel onsearch
    onscrollsnapchange onscrollsnapchanging
    onwebkitfullscreenchange onwebkitfullscreenerror
    scrollIntoViewIfNeeded
    webkitCancelFullScreen webkitCurrentFullScreenElement
    webkitExitFullscreen webkitFullscreenElement webkitFullscreenEnabled
    webkitHidden webkitIsFullScreen webkitRequestFullScreen
    webkitRequestFullscreen webkitVisibilityState
    xmlEncoding xmlStandalone xmlVersion
`;

let domClobberingNameSet: ReadonlySet<string> | undefined;

/** Reports whether `value` is the name of a built-in that `id` or `name` could clobber. */
export function isDOMClobberingName(value: string): boolean {
    domClobberingNameSet ??= new Set([
        ...domClobberingNames.trim().split(/\s+/u),
        ...chromiumDocumentClobberingNames.trim().split(/\s+/u),
    ]);
    return domClobberingNameSet.has(value);
}
