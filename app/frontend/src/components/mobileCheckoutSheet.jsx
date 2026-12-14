import { useEffect, useRef, useState } from "react";
import { getActiveVariant, getDeviceId } from '../utils/abVariant';
import { UsersInfoForm } from './checkout/UsersForm';
import { OrderDetailsTable } from './checkout/DetailsTable';
import { DonationBox } from './checkout/DonationBox';
import { mainDonation, endofyearDonation } from '../assets/copy/donations';
import { SERVICE_FEE, TIP_ENABLED } from '../config/constants';
import { isValidAmount } from '../utils/validation';
import { loadSavedCustomerInfo, hasSavedCustomerInfo, saveCustomerInfo, clearCustomerInfo, getNameProblem, normalizeName } from '../utils/customerInfo';

export default function MobileCheckoutSheet({ show, onClose, productsList, handleDeleteCart, handleConfirmation, handleError, updateCheckoutResponse }) {
  const [isLoading, setIsLoading] = useState(false);
  const [showMissingInfo, setShowMissingInfo] = useState(false);
  const [orderSubtotal, updateSubtotal] = useState(0.00);
  const [selectedDonations, updateSelectedDonation] = useState(0.00);
  const [selectedTip, updateSelectedTip] = useState(0.00);
  // Stays checked once the customer opted in (their info is already saved)
  const [saveInfo, setSaveInfo] = useState(hasSavedCustomerInfo);
  const [customerInfo, updatecustomerInfo] = useState(loadSavedCustomerInfo);
  // Saved info had a bad name: customer re-enters it and decides whether to overwrite what's saved
  const [needsReentry] = useState(() => customerInfo.needsReentry);
  const [overwriteSaved, setOverwriteSaved] = useState(null);
  const [comment, updatecomment] = useState("");
  // Synchronous guard: state updates are async, so a fast double click/tap could submit twice
  const submittingRef = useRef(false);
  // Idempotency key for this checkout attempt; reused on retry, reset after success
  const checkoutIdRef = useRef(null);

  useEffect(() => {
    let newSubtotal = 0.00;
    productsList.forEach(x => {
      newSubtotal += (x.product_quantity * x.unit_price);
    });
    updateSubtotal(newSubtotal);
  }, [productsList]);

  const orderTotal = orderSubtotal + SERVICE_FEE + selectedDonations + selectedTip;

  function submitOrder() {
    const api = import.meta.env.VITE_API;
    const api_url = api + 'checkout';

    if (submittingRef.current) return;
    submittingRef.current = true;
    checkoutIdRef.current ??= crypto.randomUUID();

    setIsLoading(true);
    fetch(api_url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        firstName: normalizeName(customerInfo.firstName),
        lastName: normalizeName(customerInfo.lastName),
        email: customerInfo.email,
        phone: customerInfo.phone,
        additionalEmails: (customerInfo.additionalEmails || []).filter(Boolean),
        donation: selectedDonations,
        ...(TIP_ENABLED && { tip: selectedTip }),
        products: productsList.filter(item => item.product_quantity !== 0),
        comments: comment,
        variant: getActiveVariant() ?? 'unknown',
        device_id: getDeviceId(),
        checkout_id: checkoutIdRef.current,
      }),
    })
      .then(res => res.json())
      .then(data => {
        setIsLoading(false);
        if (data.message === 'Successful POST Execution') {
          checkoutIdRef.current = null;
          submittingRef.current = false;
          if (needsReentry) {
            // "No, only for this order" leaves the saved info as-is (they'll be asked again next time)
            if (overwriteSaved) saveCustomerInfo(customerInfo);
          } else if (saveInfo) {
            saveCustomerInfo(customerInfo);
          } else {
            clearCustomerInfo();
          }
          updateCheckoutResponse(data);
          handleDeleteCart();
          onClose();
          handleConfirmation();
        } else {
          updateCheckoutResponse(data);
          handleError();
          submittingRef.current = false;
        }
      })
      .catch(() => {
        setIsLoading(false);
        submittingRef.current = false;
        alert("There was an error with the order");
      });
  }

  function clickPlaceOrder() {
    const additionalEmailsAllValid = (customerInfo.additionalEmails || []).every(
      (e, i) => !e || customerInfo.additionalEmailsValid?.[i]
    );
    if (
      customerInfo.validEmail &&
      customerInfo.validPhone &&
      getNameProblem(customerInfo) === null &&
      (!needsReentry || overwriteSaved !== null) &&
      orderSubtotal > 0.0 &&
      isValidAmount(selectedDonations, mainDonation.upperBound) &&
      (!TIP_ENABLED || isValidAmount(selectedTip, endofyearDonation.upperBound)) &&
      additionalEmailsAllValid
    ) {
      submitOrder();
    } else {
      setShowMissingInfo(true);
    }
  }

  if (!show) return null;

  return (
    <div
      className="fixed inset-0 z-[200] flex items-end justify-center md:hidden"
      style={{ background: 'rgba(26,21,20,0.48)' }}
      onClick={onClose}
    >
      <div
        className="bg-white rounded-t-2xl w-full max-w-[480px] max-h-[88dvh] overflow-hidden flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-brand-border flex justify-between items-center flex-shrink-0">
          <h2 className="font-display text-xl font-bold text-brand-text-primary">Your order</h2>
          <button
            className="w-8 h-8 rounded-full flex items-center justify-center text-xl text-brand-warm-gray"
            style={{ background: '#F0E8E4', border: 'none' }}
            onClick={onClose}
          >×</button>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto flex-1 px-6 py-4">
          {isLoading ? (
            <p className="text-center text-brand-warm-gray py-10">Loading…</p>
          ) : (
            <>
                {TIP_ENABLED && (
                  <DonationBox
                    selectedDonation={selectedTip}
                    updateSelectedDonation={updateSelectedTip}
                    donationProps={endofyearDonation}
                    otherId="tip-other"
                  />
                )}
              <DonationBox
                selectedDonation={selectedDonations}
                updateSelectedDonation={updateSelectedDonation}
                donationProps={mainDonation}
              />
              <OrderDetailsTable
                orderDetails={[
                  { label: "Subtotal", value: orderSubtotal },
                  { label: "Service fee", value: SERVICE_FEE },
                  { label: "Donation", value: selectedDonations },
                  ...(TIP_ENABLED ? [{ label: "Tip", value: selectedTip }] : []),
                  { label: "Total", value: orderTotal },
                ]}
              />
              <UsersInfoForm
                customerInfo={customerInfo}
                updatecustomerInfo={updatecustomerInfo}
                showMissingInfo={showMissingInfo}
                saveInfo={saveInfo}
                setSaveInfo={setSaveInfo}
                needsReentry={needsReentry}
                overwriteSaved={overwriteSaved}
                setOverwriteSaved={setOverwriteSaved}
              />
              <div className="w-full pb-4">
                <div className="font-semibold text-sm mb-1">Comments:</div>
                <textarea
                  className="w-full px-3 py-2 border border-brand-border rounded text-sm"
                  onChange={e => updatecomment(e.target.value)}
                  placeholder="Tell us what you think …"
                  rows="3"
                />
              </div>
            </>
          )}
        </div>

        {/* Footer actions */}
        <div className="px-6 py-4 border-t border-brand-border bg-brand-cream flex-shrink-0 flex gap-2.5">
          <button
            className="px-4 py-3 border-[1.5px] border-brand-border rounded-lg bg-white text-brand-warm-gray text-sm hover:bg-brand-cream flex-shrink-0"
            onClick={onClose}
          >Add more items</button>
          <button
            className="flex-1 py-3 bg-brand-rose text-white border-none rounded-lg text-[15px] font-semibold hover:bg-brand-terracotta disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={clickPlaceOrder}
            disabled={isLoading}
          >{isLoading ? 'Placing order…' : 'Place Order →'}</button>
        </div>
      </div>
    </div>
  );
}
