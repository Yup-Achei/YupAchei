using System.Diagnostics.CodeAnalysis;
using System.Reflection;
using System.Runtime.CompilerServices;
using Microsoft.EntityFrameworkCore.Metadata;
using EfConstructorBindingFactory = Microsoft.EntityFrameworkCore.Metadata.Internal.ConstructorBindingFactory;

namespace YupAchei.Infrastructure.Persistence;

/// <summary>
/// Rich domain aggregates (Place, Event, PartnerReview) only expose constructors that receive
/// owned value objects / navigations (e.g. <c>Address</c>, <c>PriceRange</c>, <c>Partner</c>),
/// which EF Core cannot bind. Instead of polluting the Domain with parameterless constructors,
/// this decorator falls back to creating an uninitialized instance (no constructor executed)
/// for Domain types; EF then hydrates every mapped property / backing field from the row.
/// Types EF can bind normally (value objects, Partner) keep the default behavior.
/// </summary>
[SuppressMessage("Usage", "EF1001:Internal EF Core API usage.", Justification = "Default factory is reused as-is; only the failure path is extended.")]
internal sealed class DomainConstructorBindingFactory : IConstructorBindingFactory
{
    private static readonly MethodInfo CreateUninitializedMethod =
        typeof(DomainConstructorBindingFactory).GetMethod(nameof(CreateUninitialized), BindingFlags.Public | BindingFlags.Static)!;

    private readonly IConstructorBindingFactory _inner;

    public DomainConstructorBindingFactory(
        IPropertyParameterBindingFactory propertyFactory,
        IParameterBindingFactories factories)
    {
        _inner = new EfConstructorBindingFactory(propertyFactory, factories);
    }

    public void GetBindings(IConventionEntityType entityType, out InstantiationBinding constructorBinding, out InstantiationBinding? serviceOnlyBinding)
    {
        try
        {
            _inner.GetBindings(entityType, out constructorBinding, out serviceOnlyBinding);
        }
        catch (InvalidOperationException) when (IsDomainType(entityType.ClrType))
        {
            constructorBinding = CreateFallback(entityType.ClrType);
            serviceOnlyBinding = null;
        }
    }

    public void GetBindings(IMutableEntityType entityType, out InstantiationBinding constructorBinding, out InstantiationBinding? serviceOnlyBinding)
    {
        try
        {
            _inner.GetBindings(entityType, out constructorBinding, out serviceOnlyBinding);
        }
        catch (InvalidOperationException) when (IsDomainType(entityType.ClrType))
        {
            constructorBinding = CreateFallback(entityType.ClrType);
            serviceOnlyBinding = null;
        }
    }

    public void GetBindings(IReadOnlyEntityType entityType, out InstantiationBinding constructorBinding, out InstantiationBinding? serviceOnlyBinding)
    {
        try
        {
            _inner.GetBindings(entityType, out constructorBinding, out serviceOnlyBinding);
        }
        catch (InvalidOperationException) when (IsDomainType(entityType.ClrType))
        {
            constructorBinding = CreateFallback(entityType.ClrType);
            serviceOnlyBinding = null;
        }
    }

    public void GetBindings(IReadOnlyComplexType complexType, out InstantiationBinding constructorBinding, out InstantiationBinding? serviceOnlyBinding)
    {
        try
        {
            _inner.GetBindings(complexType, out constructorBinding, out serviceOnlyBinding);
        }
        catch (InvalidOperationException) when (IsDomainType(complexType.ClrType))
        {
            constructorBinding = CreateFallback(complexType.ClrType);
            serviceOnlyBinding = null;
        }
    }

#pragma warning disable CS0618 // Obsolete members are still part of the interface contract.
    public bool TryBindConstructor(IMutableEntityType entityType, ConstructorInfo constructor, [NotNullWhen(true)] out InstantiationBinding? binding, [NotNullWhen(false)] out IEnumerable<ParameterInfo>? unboundParameters)
        => _inner.TryBindConstructor(entityType, constructor, out binding, out unboundParameters);

    public bool TryBindConstructor(IConventionEntityType entityType, ConstructorInfo constructor, [NotNullWhen(true)] out InstantiationBinding? binding, [NotNullWhen(false)] out IEnumerable<ParameterInfo>? unboundParameters)
        => _inner.TryBindConstructor(entityType, constructor, out binding, out unboundParameters);
#pragma warning restore CS0618

    private static bool IsDomainType(Type type) =>
        type.Assembly == typeof(YupAchei.Domain.Common.Entity).Assembly;

    private static FactoryMethodBinding CreateFallback(Type clrType) =>
        new(CreateUninitializedMethod.MakeGenericMethod(clrType), [], clrType);

    /// <summary>
    /// Creates the instance without running constructors and initializes collection backing
    /// fields (e.g. <c>_partnerReviews</c>) that field initializers would normally create, so
    /// EF can populate navigations into them.
    /// </summary>
    public static T CreateUninitialized<T>() where T : class
    {
        var instance = (T)RuntimeHelpers.GetUninitializedObject(typeof(T));

        for (var type = typeof(T); type is not null && type != typeof(object); type = type.BaseType)
        {
            foreach (var field in type.GetFields(BindingFlags.Instance | BindingFlags.NonPublic | BindingFlags.DeclaredOnly))
            {
                if (field.FieldType.IsGenericType &&
                    field.FieldType.GetGenericTypeDefinition() == typeof(List<>) &&
                    field.GetValue(instance) is null)
                {
                    field.SetValue(instance, Activator.CreateInstance(field.FieldType));
                }
            }
        }

        return instance;
    }
}
