/**
 * TCL Analytics SDK & QA Audit Engine
 * Plataforma: VTEX IO / FastStore (Next.js)
 * Ambientes: QA e PROD
 * Container ID: GTM-PXL79KXC | GA4: G-J96B8H8KL3
 */
export function installTclAnalytics(window) {
  'use strict';

  const CONFIG = {
    GA4_ID: 'G-J96B8H8KL3',
    GTM_ID: 'GTM-PXL79KXC',
    CURRENCY: 'BRL',
    BRAND_DEFAULT: 'TCL',
    DEBUG_MODE: true,
    VALID_PAYMENT_TYPES: ['pix', 'credit_card', 'boleto'],
  };

  window.dataLayer = window.dataLayer || [];

  const Utils = {
    log: function (msg, data = null) {
      if (CONFIG.DEBUG_MODE) {
        if (data) console.log(`[TCL Analytics QA] ${msg}`, data);
        else console.log(`[TCL Analytics QA] ${msg}`);
      }
    },

    sanitizeString: function (str) {
      if (typeof str !== 'string') return '';
      return str
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9_]/g, '_')
        .replace(/_+/g, '_')
        .replace(/^_+|_+$/g, '');
    },

    formatPrice: function (val) {
      const parsed = parseFloat(val);
      return isNaN(parsed) ? 0.0 : parseFloat(parsed.toFixed(2));
    },

    formatQuantity: function (val) {
      const parsed = parseInt(val, 10);
      return isNaN(parsed) || parsed < 1 ? 1 : parsed;
    },

    formatItems: function (itemsArr) {
      if (!Array.isArray(itemsArr)) return [];
      return itemsArr.map((item) => ({
        item_id: String(item.item_id || item.sku || ''),
        item_name: String(item.item_name || item.name || ''),
        price: Utils.formatPrice(item.price),
        quantity: Utils.formatQuantity(item.quantity),
        item_brand: item.item_brand || CONFIG.BRAND_DEFAULT,
        ...(item.item_category ? { item_category: item.item_category } : {}),
        ...(item.item_variant ? { item_variant: item.item_variant } : {}),
        ...(item.index !== undefined ? { index: parseInt(item.index, 10) } : {}),
      }));
    },
  };

  const TCLAnalytics = {
    push: function (eventName, ecommerceData = null, extraParams = {}) {
      window.dataLayer.push({ ecommerce: null });

      const payload = {
        event: eventName,
        ...extraParams,
      };

      if (ecommerceData) {
        payload.ecommerce = {
          currency: CONFIG.CURRENCY,
          ...ecommerceData,
        };
      }

      window.dataLayer.push(payload);
      Utils.log(`Evento disparado: ${eventName}`, payload);
    },

    trackPageView: function (pageLocation = window.location.href, pageType = 'home') {
      this.push('page_view', null, {
        page_type: Utils.sanitizeString(pageType),
        page_location: pageLocation,
      });
    },

    trackViewItemList: function (items, itemListName = '') {
      const formattedItems = Utils.formatItems(items);
      this.push('view_item_list', {
        item_list_name: itemListName,
        items: formattedItems,
      });
    },

    trackSelectItem: function (item, itemListName = '') {
      const formattedItems = Utils.formatItems([item]);
      this.push('select_item', {
        item_list_name: itemListName,
        items: formattedItems,
      });
    },

    trackViewItem: function (item) {
      const formattedItems = Utils.formatItems([item]);
      const value = formattedItems.reduce((acc, curr) => acc + curr.price * curr.quantity, 0);
      this.push('view_item', {
        value: Utils.formatPrice(value),
        items: formattedItems,
      });
    },

    trackAddToCart: function (items) {
      const formattedItems = Utils.formatItems(Array.isArray(items) ? items : [items]);
      const value = formattedItems.reduce((acc, curr) => acc + curr.price * curr.quantity, 0);
      this.push('add_to_cart', {
        value: Utils.formatPrice(value),
        items: formattedItems,
      });
    },

    trackRemoveFromCart: function (items) {
      const formattedItems = Utils.formatItems(Array.isArray(items) ? items : [items]);
      const value = formattedItems.reduce((acc, curr) => acc + curr.price * curr.quantity, 0);
      this.push('remove_from_cart', {
        value: Utils.formatPrice(value),
        items: formattedItems,
      });
    },

    trackViewCart: function (items) {
      const formattedItems = Utils.formatItems(items);
      const value = formattedItems.reduce((acc, curr) => acc + curr.price * curr.quantity, 0);
      this.push('view_cart', {
        value: Utils.formatPrice(value),
        items: formattedItems,
      });
    },

    trackBeginCheckout: function (items, coupon = '') {
      const formattedItems = Utils.formatItems(items);
      const value = formattedItems.reduce((acc, curr) => acc + curr.price * curr.quantity, 0);
      const ecommercePayload = {
        value: Utils.formatPrice(value),
        items: formattedItems,
      };
      if (coupon) ecommercePayload.coupon = coupon;

      this.push('begin_checkout', ecommercePayload);
    },

    trackCheckoutStep: function (stepName, extraData = {}) {
      const sanitizedStep = Utils.sanitizeString(stepName);
      const eventName = `checkout_step_${sanitizedStep}`;
      this.push(eventName, null, {
        step: sanitizedStep,
        ...extraData,
      });
    },

    trackAddShippingInfo: function (items, shippingTier = '', value = 0) {
      const formattedItems = Utils.formatItems(items);
      const calcValue =
        value > 0
          ? value
          : formattedItems.reduce((acc, curr) => acc + curr.price * curr.quantity, 0);

      this.push('add_shipping_info', {
        value: Utils.formatPrice(calcValue),
        shipping_tier: shippingTier,
        items: formattedItems,
      });
    },

    trackAddPaymentInfo: function (items, paymentType = 'credit_card', value = 0) {
      const formattedItems = Utils.formatItems(items);
      const calcValue =
        value > 0
          ? value
          : formattedItems.reduce((acc, curr) => acc + curr.price * curr.quantity, 0);

      this.push('add_payment_info', {
        value: Utils.formatPrice(calcValue),
        payment_type: paymentType,
        items: formattedItems,
      });
    },

    trackPurchase: function (transactionId, items, value, shipping = 0, tax = 0, coupon = '') {
      if (!transactionId) {
        console.error(
          '[TCL Analytics] Falha: transaction_id é obrigatório para o evento purchase.'
        );
        return;
      }

      const lockKey = `tcl_purchase_fired_${transactionId}`;
      if (window.sessionStorage && window.sessionStorage.getItem(lockKey)) {
        Utils.log(
          `[Duplicidade Evitada] Purchase com ID ${transactionId} já foi enviado nesta sessão.`
        );
        return;
      }

      const formattedItems = Utils.formatItems(items);
      const ecommercePayload = {
        transaction_id: String(transactionId),
        value: Utils.formatPrice(value),
        shipping: Utils.formatPrice(shipping),
        tax: Utils.formatPrice(tax),
        items: formattedItems,
      };
      if (coupon) ecommercePayload.coupon = coupon;

      this.push('purchase', ecommercePayload);

      if (window.sessionStorage) {
        window.sessionStorage.setItem(lockKey, 'true');
      }
    },

    trackSelectPromotion: function (promoId, promoName, creativeName, creativeSlot) {
      this.push('select_promotion', {
        promotion_id: promoId,
        promotion_name: promoName,
        creative_name: creativeName,
        creative_slot: creativeSlot,
      });
    },

    trackMenuClick: function (action, label = '') {
      this.push('menu_click', null, {
        action: Utils.sanitizeString(action),
        label: label,
      });
    },

    trackFormSubmit: function (formType = 'formulario_newsletter', pageLocation = '') {
      const extraParams = pageLocation ? { page_location: pageLocation } : {};
      this.push(formType, null, extraParams);
    },

    trackPage404: function (pageLocation = window.location.href) {
      this.push('page_view', null, {
        page_type: '404',
        page_location: pageLocation,
      });
    },
  };

  const TCLAnalyticsQA = {
    audit: function () {
      const dl = window.dataLayer || [];
      const issues = [];
      let previousWasNullEcommerce = false;

      Utils.log('Iniciando auditoria no dataLayer...', { totalEntries: dl.length });

      dl.forEach((item, index) => {
        if (item && item.ecommerce === null) {
          previousWasNullEcommerce = true;
          return;
        }

        if (item && item.event) {
          const eventName = item.event;

          if (item.ecommerce && !previousWasNullEcommerce) {
            issues.push(
              `Item [${index}] (${eventName}): Disparado sem push prévio de { ecommerce: null }.`
            );
          }

          previousWasNullEcommerce = false;

          if (eventName === 'page_view' && !item.page_type) {
            issues.push('Evento page_view sem parâmetro page_type.');
          }

          if (['view_item_list', 'select_item'].includes(eventName)) {
            if (!item.ecommerce?.item_list_name) {
              issues.push(`Evento ${eventName} sem item_list_name.`);
            }
          }

          if (['add_to_cart', 'view_cart', 'begin_checkout'].includes(eventName)) {
            if (!item.ecommerce?.value && item.ecommerce?.value !== 0) {
              issues.push(`Evento ${eventName} sem parâmetro value.`);
            }
          }

          if (eventName === 'add_payment_info') {
            const validPaymentTypes = CONFIG.VALID_PAYMENT_TYPES;
            if (
              !item.ecommerce?.payment_type ||
              !validPaymentTypes.includes(item.ecommerce.payment_type)
            ) {
              issues.push(
                `payment_type inválido: "${item.ecommerce?.payment_type}". Esperado: pix, credit_card ou boleto.`
              );
            }
          }

          if (eventName === 'purchase') {
            if (
              !item.ecommerce?.transaction_id ||
              String(item.ecommerce.transaction_id).trim() === ''
            ) {
              issues.push('Evento purchase sem transaction_id válido.');
            }
          }
        }
      });

      if (issues.length === 0) {
        console.log(
          '%c[TCL Analytics QA] ✅ NENHUM ERRO ENCONTRADO NO DATALAYER!',
          'color: #00b300; font-weight: bold;'
        );
        return { success: true, issues: [] };
      } else {
        console.group(
          '%c[TCL Analytics QA] ⚠️ INCONSISTÊNCIAS DETECTADAS:',
          'color: #ff0000; font-weight: bold;'
        );
        issues.forEach((err) => console.error(`- ${err}`));
        console.groupEnd();
        return { success: false, issues: issues };
      }
    },
  };

  window.TCLAnalytics = TCLAnalytics;
  window.TCLAnalyticsQA = TCLAnalyticsQA;
}
