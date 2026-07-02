// Auth
export interface LoginRequest { username: string; password: string; }
export interface SignupRequest { username: string; email: string; password: string; firstName: string; lastName: string; phoneNumber?: string; }
export interface UserResponse { userId: number; username: string; email: string; firstName: string; lastName: string; phoneNumber: string; giftPoints: number; registrationDate: string; }
export interface JwtAuthResponse { accessToken: string; tokenType: string; user: UserResponse; }

// Product
export interface ProductResponse { productId: number; title: string; author: string; isbn: string; description: string; price: number; discountPrice?: number; categoryId: number; categoryName: string; brandId: number; brandName: string; stockQuantity: number; imageUrl: string; tentativeDeliveryDays: number; rating: number; }
export interface ProductRequest { title: string; author: string; isbn?: string; description?: string; price: number; discountPrice?: number; categoryId: number; brandId: number; stockQuantity: number; imageUrl?: string; tentativeDeliveryDays?: number; }
export interface Page<T> { content: T[]; totalElements: number; totalPages: number; number: number; size: number; first: boolean; last: boolean; }

// Category & Brand
export interface CategoryResponse { categoryId: number; categoryName: string; description: string; parentCategoryId?: number; }
export interface BrandResponse { brandId: number; brandName: string; description: string; logoUrl?: string; }

// Cart
export interface CartItemResponse { cartItemId: number; product: ProductResponse; quantity: number; priceAtAdd: number; subtotal: number; }
export interface CartResponse { cartId: number; userId: number; items: CartItemResponse[]; subtotal: number; itemCount: number; }
export interface AddToCartRequest { productId: number; quantity: number; }

// Address
export interface AddressResponse { addressId: number; fullName: string; addressLine1: string; addressLine2?: string; city: string; state: string; country: string; postalCode: string; phoneNumber: string; addressType: string; isDefault: boolean; }
export interface AddressRequest { fullName: string; addressLine1: string; addressLine2?: string; city: string; state: string; country: string; postalCode: string; phoneNumber: string; addressType: string; isDefault?: boolean; }

// Order
export interface OrderItemResponse { orderItemId: number; productId: number; productTitle: string; productAuthor: string; imageUrl: string; quantity: number; priceAtPurchase: number; subtotal: number; }
export interface PaymentResponse { paymentId: number; paymentMethod: string; paymentStatus: string; transactionId: string; amount: number; paymentDate: string; cardLastFourDigits?: string; }
export interface OrderResponse { orderId: number; userId: number; orderDate: string; totalAmount: number; discountAmount: number; giftPointsUsed: number; finalAmount: number; orderStatus: string; cancellationDeadline: string; address: AddressResponse; items: OrderItemResponse[]; payment?: PaymentResponse; }
export interface CreateOrderRequest { addressId: number; giftPointsToUse?: number; }
export interface PaymentRequest { paymentMethod: string; transactionId: string; cardLastFourDigits?: string; }

// Review
export interface ReviewResponse { reviewId: number; productId: number; userId: number; username: string; rating: number; reviewText: string; reviewDate: string; isVerifiedPurchase: boolean; }
export interface ReviewRequest { productId: number; rating: number; reviewText?: string; }
