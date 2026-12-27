
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  MapPin,
  Plus,
  Pencil,
  Trash2,
  Check,
  Star,
  Loader2,
} from "lucide-react";

import {
  fetchAddresses,
  removeAddress,
  makeDefaultAddress,
  clearAddressMessages,
} from "../../features/addresses/addressSlice";

import AddressForm from "../../components/customer/AddressForm";

function AddressesPage() {
  const dispatch = useDispatch();

  const {
    addresses,
    isLoading,
    isSubmitting,
    isDeleting,
    error,
    successMessage,
  } = useSelector((state) => state.addresses);

  const [showForm, setShowForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    dispatch(fetchAddresses());

    return () => {
      dispatch(clearAddressMessages());
    };
  }, [dispatch]);

  const handleAdd = () => {
    dispatch(clearAddressMessages());
    setEditingAddress(null);
    setShowForm(true);
  };

  const handleEdit = (address) => {
    dispatch(clearAddressMessages());
    setEditingAddress(address);
    setShowForm(true);
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingAddress(null);
    dispatch(fetchAddresses());
  };

  const handleDelete = async (addressId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this address?"
    );

    if (!confirmed) return;

    setDeletingId(addressId);
    dispatch(clearAddressMessages());

    try {
      await dispatch(removeAddress(addressId)).unwrap();
      await dispatch(fetchAddresses()).unwrap();
    } catch {
      // Redux stores the API error.
    } finally {
      setDeletingId(null);
    }
  };

  const handleSetDefault = async (addressId) => {
    dispatch(clearAddressMessages());

    try {
      await dispatch(makeDefaultAddress(addressId)).unwrap();
    } catch {
      // Redux stores the API error.
    }
  };

  const inputButtonClass =
    "inline-flex items-center gap-2 text-sm font-medium transition";

  return (
    <main className="min-h-screen bg-[#F3EDE3]">
      {/* Page Header */}
      <section className="border-b border-[#DED7CB] bg-white">
        <div className="mx-auto max-w-[1200px] px-6 py-12 sm:px-10">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#66734A]">
            Your Account
          </p>

          <h1 className="mt-3 text-3xl font-semibold text-[#292B25] sm:text-4xl">
            My Addresses
          </h1>

          <p className="mt-3 text-sm text-[#77776F]">
            Manage your saved delivery addresses.
          </p>
        </div>
      </section>

      {/* Address Content */}
      <section className="mx-auto max-w-[1200px] px-6 py-12 sm:px-10">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-[#292B25]">
              Saved Addresses
            </h2>

            <p className="mt-1 text-sm text-[#77776F]">
              {addresses.length}{" "}
              {addresses.length === 1 ? "address" : "addresses"} saved
            </p>
          </div>

          <button
            type="button"
            onClick={showForm ? () => setShowForm(false) : handleAdd}
            className="inline-flex items-center gap-2 rounded-lg bg-[#66734A] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#56633D]"
          >
            <Plus size={18} />
            {showForm ? "Close Form" : "Add New Address"}
          </button>
        </div>

        {/* Address Form */}
        {showForm && (
          <section className="mb-8 border border-[#DED7CB] bg-white p-6 sm:p-8">
            <h2 className="mb-6 text-lg font-semibold text-[#292B25]">
              {editingAddress ? "Edit Address" : "Add New Address"}
            </h2>

            <AddressForm
              key={editingAddress?._id || "new-address"}
              address={editingAddress}
              onSuccess={handleFormSuccess}
              onCancel={() => {
                setShowForm(false);
                setEditingAddress(null);
                dispatch(clearAddressMessages());
              }}
            />
          </section>
        )}

        {/* Messages */}
        {successMessage && (
          <p
            role="status"
            className="mb-6 border border-green-200 bg-green-50 p-4 text-sm text-green-700"
          >
            {successMessage}
          </p>
        )}

        {error && (
          <p
            role="alert"
            className="mb-6 border border-red-200 bg-red-50 p-4 text-sm text-red-600"
          >
            {error}
          </p>
        )}

        {/* Loading */}
        {isLoading ? (
          <div className="flex min-h-64 items-center justify-center">
            <Loader2
              size={32}
              className="animate-spin text-[#66734A]"
            />
          </div>
        ) : addresses.length === 0 ? (
          /* Empty State */
          <div className="border border-dashed border-[#CFC5B5] bg-white px-6 py-16 text-center">
            <div className="mx-auto grid size-16 place-items-center rounded-full bg-[#EEF0E8] text-[#66734A]">
              <MapPin size={28} />
            </div>

            <h3 className="mt-5 text-lg font-semibold text-[#292B25]">
              No addresses saved yet
            </h3>

            <p className="mt-2 text-sm text-[#77776F]">
              Add a delivery address to make checkout easier.
            </p>

            <button
              type="button"
              onClick={handleAdd}
              className="mt-6 rounded-lg bg-[#66734A] px-6 py-3 text-sm font-medium text-white hover:bg-[#56633D]"
            >
              Add Your First Address
            </button>
          </div>
        ) : (
          /* Address Cards */
          <div className="grid gap-5 md:grid-cols-2">
            {addresses.map((address) => (
              <article
                key={address._id}
                className="border border-[#DED7CB] bg-white p-6 transition hover:border-[#A7AF96]"
              >
                {/* Card Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="grid size-11 shrink-0 place-items-center bg-[#EEF0E8] text-[#66734A]">
                      <MapPin size={21} />
                    </div>

                    <div>
                      <h3 className="font-semibold capitalize text-[#292B25]">
                        {address.addressType || "Address"}
                      </h3>

                      <p className="mt-0.5 text-xs text-[#77776F]">
                        {address.fullName}
                      </p>
                    </div>
                  </div>

                  {address.isDefault && (
                    <span className="inline-flex shrink-0 items-center gap-1 bg-[#EEF0E8] px-3 py-1.5 text-xs font-medium text-[#66734A]">
                      <Star size={13} />
                      Default
                    </span>
                  )}
                </div>

                {/* Address Details */}
                <div className="mt-6 space-y-1.5 text-sm leading-relaxed text-[#77776F]">
                  <p className="font-medium text-[#292B25]">
                    {address.fullName}
                  </p>

                  <p>{address.phone}</p>
                  <p>{address.addressLine1}</p>

                  {address.addressLine2 && (
                    <p>{address.addressLine2}</p>
                  )}

                  {address.landmark && (
                    <p>Near {address.landmark}</p>
                  )}

                  <p>
                    {address.city}, {address.state} - {address.postalCode}
                  </p>

                  <p>{address.country}</p>
                </div>

                {/* Card Actions */}
                <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-[#DED7CB] pt-5">
                  <button
                    type="button"
                    onClick={() => handleEdit(address)}
                    className={`${inputButtonClass} text-[#66734A] hover:text-[#292B25]`}
                  >
                    <Pencil size={15} />
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(address._id)}
                    disabled={deletingId === address._id || isDeleting}
                    className={`${inputButtonClass} text-red-500 hover:text-red-700 disabled:opacity-50`}
                  >
                    {deletingId === address._id ? (
                      <Loader2 size={15} className="animate-spin" />
                    ) : (
                      <Trash2 size={15} />
                    )}
                    Delete
                  </button>

                  {!address.isDefault && (
                    <button
                      type="button"
                      onClick={() => handleSetDefault(address._id)}
                      disabled={isSubmitting}
                      className={`${inputButtonClass} text-[#77776F] hover:text-[#66734A] disabled:opacity-50`}
                    >
                      <Check size={15} />
                      Set as Default
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default AddressesPage;
